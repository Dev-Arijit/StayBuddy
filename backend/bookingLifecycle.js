const Booking = require("./models/Booking");
const Property = require("./models/Property");
const { check, locked } = require("./inventory");
const { emit } = require("./live");

const valid = d => d instanceof Date && Number.isFinite(+d);
function due(b, now) {
  return valid(b.checkIn) && valid(b.checkOut) && b.checkIn < b.checkOut && b.checkOut <= now;
}

// Called inside the same property lock as approval, cancellation and room edits.
// Date-only bookings use inventory.period's UTC [move-in, move-out) boundary.
async function complete(b, now, checkout = false) {
  check(b.status === "confirmed" && valid(b.checkIn) && b.checkIn <= now,
    "Only a confirmed stay that has started can be checked out.", 409);
  const ended = due(b, now);
  check(ended || checkout, "Stay has not ended", 409);
  check(ended || b.cancellation !== "pending", "Review the pending cancellation first.", 409);
  const set = { status: "completed", completedAt: ended ? b.checkOut : now };
  // A pending request cannot cancel a stay after its natural end. Keep its audit trail.
  if (b.cancellation === "pending") {
    const i = b.requests.length - 1;
    set.cancellation = "expired";
    if (i >= 0 && b.requests[i].status === "pending") {
      set["requests." + i + ".status"] = "expired";
      set["requests." + i + ".processedAt"] = now;
    }
  }
  const result = await Booking.findOneAndUpdate(
    {
      _id: b._id, status: "confirmed", checkIn: b.checkIn, owner: b.owner,
      // Mongoose may expose a malformed legacy value as undefined. Never match a
      // newly corrected Date when checking out a stay with an unknown end.
      ...(valid(b.checkOut) ? { checkOut: b.checkOut } : { $expr: { $ne: [{ $type: "$checkOut" }, "date"] } }),
    },
    { $set: set, $push: { events: { status: "completed", recipient: b.tenant, at: now } } },
    { returnDocument: "after", runValidators: true },
  );
  check(result, "Booking changed. Please refresh.", 409);
  return result;
}
function signal(b) {
  emit("inventory");
  emit("notice", b.owner, b.tenant);
}

async function reconcile({ dryRun = false, audit = false, now = new Date() } = {}) {
  const report = { examined: 0, eligible: 0, completed: 0, review: [] };
  const query = { status: "confirmed" };
  if (!audit) query.checkOut = { $lte: now };
  const rows = Booking.find(query).select("checkIn checkOut owner property tenant").lean().cursor();
  for await (const row of rows) {
    report.examined++;
    const review = reason => report.review.push({ id: row._id, reason });
    if (!valid(row.checkIn) || !valid(row.checkOut) || row.checkOut <= row.checkIn) {
      review("Check stay dates manually");
      continue;
    }
    if (!due(row, now)) continue;
    if (!row.tenant || !row.owner || !await Property.exists({ _id: row.property, owner: row.owner })) {
      review("Verify booking participants and property ownership");
      continue;
    }
    report.eligible++;
    if (dryRun) continue;
    try {
      const updated = await locked(row.property, async p => {
        const b = await Booking.findOne({ _id: row._id, property: p._id, owner: p.owner, status: "confirmed" });
        if (b && due(b, now)) return complete(b, now);
      });
      if (updated) {
        report.completed++;
        signal(updated);
      }
    } catch (e) {
      if (e.status !== 409) throw e;
      review("Concurrent change or busy property, retry on next sweep");
    }
  }
  return report;
}

function startLifecycle() {
  let running = false;
  async function tick() {
    if (running) return;
    running = true;
    try {
      const result = await reconcile();
      if (result.completed || result.review.length)
        console.log("Booking reconciliation", result.completed, "completed,", result.review.length, "to review");
    } catch (e) {
      console.error("Booking reconciliation failed", e.message);
    } finally {
      running = false;
    }
  }
  setInterval(tick, 60000).unref();
  return tick();
}
module.exports = { complete, reconcile, signal, startLifecycle };
