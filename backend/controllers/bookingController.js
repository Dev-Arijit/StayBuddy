const { muted } = require("../account");
const Booking = require("../models/Booking");
const User = require("../models/User");
const Property = require("../models/Property");
const { eligible, check, period, quote, locked, rooms, load, overlappingEnd } = require("../inventory");
const { emit } = require("../live");
const same = (a, b) => String(a) === String(b);
const { signal, complete } = require("../bookingLifecycle");
exports.createBooking = async (req, res) => {
  const {
    propertyId,
    roomKey,
    mode = "bed",
    checkIn,
    checkOut,
    message,
    expected,
    expectedDeposit,
  } = req.body;
  check(req.user.role === "student", "Students only", 403);
  check(
    checkIn && checkOut && (!message || (typeof message === "string" && message.length <= 2000)),
    "Check dates and message",
  );
  const [a, z] = period(checkIn, checkOut);
  check(a >= Date.now(), "Choose a future move-in date");
  const data = await locked(propertyId, async (p) => {
    const bs = await Booking.find({
      property: p._id,
      status: { $in: ["pending", "confirmed"] },
      checkIn: { $lt: z },
      ...overlappingEnd(a),
    });
    const key = roomKey || rooms(p)[0].key;
    check(
      !bs.some((b) => same(b.tenant, req.user._id) && (b.roomKey || "main") === key),
      "You already requested this room for overlapping dates.",
      409,
    );
    const q = quote(p, bs, key, mode, a, z);
    eligible(q, req.user.gender);
    check(
      expected === undefined || q.amount === Number(expected),
      "Rent changed. Review the new rate.",
      409,
    );
    check(
      expectedDeposit === undefined || q.deposit === Number(expectedDeposit),
      "Deposit changed. Review the new quote.",
      409,
    );
    return Booking.create({
      ...q,
      title: p.title,
      property: p._id,
      owner: p.owner,
      tenant: req.user._id,
      message,
      checkIn: a,
      checkOut: z,
      events: [{ muted: await muted(p.owner, "requests"), status: "pending", at: new Date(), recipient: p.owner }],
    });
  });
  signal(data);
  res.status(201).json({
    success: true,
    data: await Booking.findById(data.id)
      .populate("property", "title location price images")
      .populate("owner tenant", "name email phone avatar"),
  });
};
async function transition(req, res) {
  const { status: requested, reason } = req.body || {};
  const status = requested;
  const initial = await Booking.findById(req.params.id);
  check(
    initial && same(req.user._id, initial.owner) && req.user.role === "owner",
    "Access denied",
    403,
  );
  let changed = false;
  const data = await locked(initial.property, async (p) => {
    const b = await Booking.findById(initial._id);
    check(same(p.owner, b.owner), "Owner changed", 403);
    if (["cancelled", "completed", "confirmed", "rejected"].includes(status) && b.status === status)
      return b;
    const now = new Date();
    if (status === "completed") {
      changed = true;
      return complete(b, now, req.body.confirmCheckout === true);
    }
    check(b.cancellation !== "pending", "Review the pending cancellation first.", 409);
    check(
      (b.status === "pending" && ["confirmed", "rejected", "cancelled"].includes(status)) ||
        (b.status === "confirmed" && status === "cancelled"),
      "Booking status already changed.",
      409,
    );
    if (status === "cancelled") {
      check(b.status === "pending" || now < b.checkOut, "Stay already ended", 409);
      b.cancelledAt = now;
      b.cancelledBy = req.user.role;
      b.reason = String(reason || "No reason supplied").slice(0, 500);
    }
    if (status === "confirmed") {
      check(now < b.checkIn, "Move-in has passed. Reject this request and ask for new dates.", 409);
      const list = await Booking.find({ property: p._id, status: "confirmed" });
      if (b.mode) {
        const q = quote(p, list, b.roomKey, b.mode, +b.checkIn, +b.checkOut);
        eligible(q, (await User.findById(b.tenant).select("gender"))?.gender);
      } else {
        const r = rooms(p).find((x) => x.key === "main");
        if (r) eligible(r, (await User.findById(b.tenant).select("gender"))?.gender);
        check(
          r && p.available && !p.archived && load(r, list, +b.checkIn, +b.checkOut).free === r.beds,
          "Legacy room unavailable",
          409,
        );
      }
      // Capture affected waitlisted requests in the same durable write as the acceptance.
      const waiting = await Booking.find({
        property: p._id,
        status: "pending",
        _id: { $ne: b._id },
        checkIn: { $lt: b.checkOut },
        checkOut: { $gt: b.checkIn },
      });
      const r = rooms(p).find((x) => x.key === (b.roomKey || "main"));
      const future = [...list, { ...b.toObject(), status: "confirmed" }];
      b.conflicts = waiting
        .filter((w) => {
          if ((w.roomKey || "main") !== r.key) return false;
          const fits = (rows) =>
            load(r, rows, +w.checkIn, +w.checkOut).free >= (w.mode === "bed" ? 1 : r.beds);
          return fits(list) && !fits(future);
        })
        .map((w) => ({ recipient: w.tenant, booking: w._id, at: now }));
    }
    b.status = status;
    const kind = status === "confirmed" ? "confirmations" : status === "rejected" ? "rejections" : null;
    b.events.push({ status, at: now, recipient: b.tenant, muted: await muted(b.tenant, kind) });
    await b.save();
    changed = true;
    return b;
  });
  if (changed) {
    signal(data);
    for (const c of data.conflicts || []) emit("notice", c.recipient);
  }
  const result = (await data.populate("property", "title location price images")).toObject();
  delete result.conflicts;
  delete result.notes;
  res.json({ success: true, data: result });
}
exports.updateBookingStatus = transition;
// Keep the request, decision, booking and notification event in one atomic document write.
// The request id prevents an old approval from applying to a resubmitted request.
exports.cancelBooking = async (req, res) => {
  const { action = "request", requestId, reason = "" } = req.body || {};
  check(
    typeof reason === "string" && reason.length <= 500,
    "Reason must be at most 500 characters",
  );
  const student = ["request", "withdraw", "withdrawBooking"].includes(action);
  check(student || ["approve", "reject"].includes(action), "Unknown cancellation action");
  check(req.user.role === (student ? "student" : "owner"), "Access denied", 403);
  const filter = { _id: req.params.id, [student ? "tenant" : "owner"]: req.user._id };
  const initial = await Booking.findOne(filter);
  check(initial, "Access denied", 403);
  const result = await locked(initial.property, async (p) => {
    const b = await Booking.findOne(filter);
    check(b && same(p.owner, b.owner), "Access denied", 403);
    const now = new Date();
    let event;
    if (b.status === "pending" && ["request", "withdrawBooking"].includes(action)) {
      b.status = "cancelled";
      b.cancelledBy = "student";
      b.cancelledAt = now;
      b.reason = reason.trim();
      event = "booking request withdrawn";
    } else {
      check(b.status === "confirmed", "Booking is no longer confirmed.", 409);
      if (action === "request") {
        check(b.checkOut > now, "Stay has ended.", 409);
        check(b.cancellation !== "pending", "Cancellation already requested.", 409);
        b.requests.push({ reason: reason.trim(), status: "pending", requestedAt: now });
        b.cancellation = "pending";
        event = "cancellation requested";
      } else {
        const last = b.requests.at(-1);
        check(
          b.cancellation === "pending" && last && last.id === requestId,
          "This request is no longer pending.",
          409,
        );
        check(!b.checkOut || now < b.checkOut, "Stay has ended.", 409);
        const outcome = { approve: "approved", reject: "rejected", withdraw: "withdrawn" }[action];
        check(outcome, "This booking has already been confirmed.", 409);
        last.status = b.cancellation = outcome;
        last.processedAt = now;
        last.response = reason.trim();
        event = "cancellation " + outcome;
        if (action === "approve") {
          b.status = "cancelled";
          b.cancelledBy = "student";
          b.cancelledAt = now;
          b.reason = last.reason;
        }
      }
    }
    const recipient = student ? b.owner : b.tenant;
    const kind = event === "booking request withdrawn" ? "requests" : "cancellations";
    b.events.push({ status: event, at: now, recipient, muted: await muted(recipient, kind) });
    await b.save();
    return b;
  });
  signal(result);
  res.json({
    success: true,
    data: {
      status: result.status,
      cancellation: result.cancellation,
      requestId: result.requests.at(-1)?.id,
    },
  });
};
exports.hideBooking = async (req, res) => {
  check(req.user.role === "student", "Students only", 403);
  const b = await Booking.findOneAndUpdate(
    {
      _id: req.params.id,
      tenant: req.user._id,
      status: { $in: ["cancelled", "completed", "rejected"] },
      cancellation: { $ne: "pending" },
      hiddenByStudentAt: null,
    },
    { $set: { hiddenByStudentAt: new Date() } },
    { timestamps: false },
  );
  check(b, "Only your rejected, cancelled or completed bookings can be removed.", 409);
  emit("history", b.tenant);
  res.json({ success: true });
};
async function owned(user) {
  return {
    owner: user._id,
    property: { $in: await Property.distinct("_id", { owner: user._id }) },
  };
}
function history(rows) {
  return rows.map((row) => {
    const b = row.toObject();
    const room = b.property?.rooms?.find((r) => r.key === (b.roomKey || "main"));
    if (room) {
      b.preference = room.preference;
      b.roomName = room.name;
    }
    if (b.property) delete b.property.rooms;
    delete b.hiddenByStudentAt;
    return b;
  });
}
// -------- GET MY BOOKINGS (tenant) --------

exports.getMyBookings = async (req, res) => {
  check(req.user.role === "student", "Students only", 403);
  try {
    const bookings = await Booking.find({ tenant: req.user._id, hiddenByStudentAt: null })
      .select("-notes")
      .populate("property", "title location images type rooms")
      .populate("owner", "name email phone avatar")
      .sort({ createdAt: -1 });

    res.json({ success: true, data: history(bookings) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// -------- GET BOOKINGS FOR OWNER --------

exports.getOwnerBookings = async (req, res) => {
  try {
    if (req.user.role !== "owner") {
      return res.status(403).json({ success: false, message: "Only owners can access this" });
    }

    const bookings = await Booking.find(await owned(req.user))
      .populate("property", "title location images type rooms")
      .populate("tenant", "name email phone avatar")
      .sort({ createdAt: -1 });

    res.json({ success: true, data: history(bookings) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// -------- GET OWNER STATS --------

exports.getOwnerStats = async (req, res) => {
  try {
    if (req.user.role !== "owner") {
      return res.status(403).json({ success: false, message: "Only owners can access this" });
    }

    const bookings = await Booking.find(await owned(req.user));

    const stats = {
      total: bookings.length,
      cancellationRequests: bookings.filter((b) => b.cancellation === "pending").length,
      pending: bookings.filter((b) => b.status === "pending").length,
      confirmed: bookings.filter((b) => b.status === "confirmed").length,
      completed: bookings.filter((b) => b.status === "completed").length,
      cancelled: bookings.filter((b) => b.status === "cancelled").length,
      totalRevenue: bookings
        .filter((b) => b.status === "confirmed" || b.status === "completed")
        .reduce((sum, b) => sum + (b.amount || 0), 0),
    };

    // Monthly revenue for last 6 months
    const now = new Date();
    const monthlyRevenue = [];
    for (let i = 5; i >= 0; i--) {
      const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      const monthBookings = bookings.filter((b) => {
        const created = new Date(b.createdAt);
        return (
          created >= month &&
          created < monthEnd &&
          (b.status === "confirmed" || b.status === "completed")
        );
      });
      monthlyRevenue.push({
        month: month.toLocaleString("default", { month: "short" }),
        revenue: monthBookings.reduce((s, b) => s + (b.amount || 0), 0),
        count: monthBookings.length,
      });
    }

    res.json({ success: true, data: { stats, monthlyRevenue } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
