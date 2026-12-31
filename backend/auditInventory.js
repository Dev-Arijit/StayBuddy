// Read-only. Derive occupancy exactly as the API does, without creating collections or indexes.
require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");
mongoose.set("autoCreate", false);
mongoose.set("autoIndex", false);
const Property = require("./models/Property");
const Booking = require("./models/Booking");
const { present, searchRange, rooms, overlappingEnd } = require("./inventory");
async function audit() {
  const range = searchRange(...process.argv.slice(2));
  await mongoose.connect(process.env.MONGO_URI);
  const properties = await Property.find().lean();
  const records = await Booking.find({
    status: { $in: ["confirmed", "pending"] },
    checkIn: { $lt: range[1] },
    ...overlappingEnd(range[0]),
  })
    .select("owner property roomKey mode status checkIn checkOut")
    .lean();
  const byProperty = new Map(properties.map((p) => [String(p._id), { p, rows: [] }]));
  const report = {
    properties: properties.length,
    legacy: 0,
    missingPreferences: 0,
    confirmed: 0,
    legacyWholeRoom: 0,
    rooms: 0,
    peakReservedBeds: 0,
    freeBeds: 0,
    issues: [],
  };
  for (const b of records) {
    const entry = byProperty.get(String(b.property));
    if (!entry || !rooms(entry.p).some((r) => r.key === (b.roomKey || "main")))
      report.issues.push({ booking: b._id, issue: "missing property or room" });
    if (!entry) continue;
    if (String(entry.p.owner) !== String(b.owner))
      report.issues.push({ booking: b._id, issue: "owner mismatch" });
    if (b.status === "confirmed") {
      report.confirmed++;
      if (!b.mode) report.legacyWholeRoom++;
    }
    entry.rows.push(b);
  }
  for (const { p, rows } of byProperty.values()) {
    if (!p.rooms?.length) report.legacy++;
    for (const r of present(p, rows, range).rooms) {
      report.rooms++;
      report.peakReservedBeds += r.peak;
      report.freeBeds += r.free;
      if (!r.preference) report.missingPreferences++;
      if (r.peak > r.beds)
        report.issues.push({ property: p._id, room: r.key, issue: "capacity exceeded" });
    }
  }
  console.log(JSON.stringify(report, null, 2));
}
audit()
  .catch((err) => {
    console.error(err.name, "Inventory audit failed");
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
