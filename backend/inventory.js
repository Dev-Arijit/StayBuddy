const Property = require("./models/Property");
const Booking = require("./models/Booking");
const { randomUUID } = require("crypto");
const day = 86400000;
function check(ok, message, status = 400) {
  if (!ok) throw Object.assign(new Error(message), { status });
}
const iso = (d) => new Date(d).toISOString().slice(0, 10);
function period(start, end) {
  const a = start || iso(Date.now()),
    b = end || (Number.isFinite(Date.parse(a)) ? iso(Date.parse(a) + day) : "");
  for (const x of [a, b])
    check(
      typeof x === "string" &&
        /^\d{4}-\d\d-\d\d$/.test(x) &&
        Number.isFinite(Date.parse(x)) &&
        iso(x) === x,
      "Invalid dates",
    );
  check(a < b, "Move-out must follow move-in");
  return [Date.parse(a), Date.parse(b)];
}
// With no dates, show inventory committed at the busiest point from today onward.
// Closures still refer to today. A dated query always uses its exact half-open interval.
function searchRange(start, end) {
  if (start || end) return period(start, end);
  return [period()[0], Date.parse("9999-12-31"), true];
}
function rates(r) {
  const exclusive =
    r.autoExclusive || r.exclusive == null || r.exclusive === ""
      ? r.rent * r.beds
      : Number(r.exclusive);
  return { bed: Number(r.rent), exclusive };
}
function options(r, free) {
  const prices = rates(r);
  return Object.entries(prices)
    .filter(([mode]) => r.mode === "both" || r.mode === mode)
    .map(([mode, price]) => ({ mode, price, available: free >= (mode === "bed" ? 1 : r.beds) }));
}
function eligible(r, gender) {
  if (!r.preference || r.preference === "coed") return;
  check(
    gender === (r.preference === "boys" ? "male" : "female"),
    "This room is " +
      (r.preference === "boys" ? "Boys Only" : "Girls Only") +
      ". Check the student's gender in their profile or choose another room.",
    409,
  );
}
function rooms(p) {
  if (p.rooms?.length) return p.rooms;
  const beds = parseInt(p.capacity) || 1;
  return [
    {
      key: "main",
      name: beds > 1 ? "Shared room" : p.capacity || "Room",
      beds,
      rent: p.price,
      autoExclusive: true,
      exclusive: rates({ rent: p.price, beds }).exclusive,
      mode: beds > 1 ? "both" : "bed",
      state: "open",
      amenities: [],
    },
  ];
}
function configure(p, raw) {
  let list = raw;
  if (typeof raw === "string") {
    try {
      list = JSON.parse(raw);
    } catch {
      check(false, "Invalid room list");
    }
  }
  if (!list) {
    check(!p.isNew, "Add a room with an accommodation preference.");
    return;
  }
  check(Array.isArray(list) && list.length && list.length <= 100, "Provide 1–100 rooms");
  const seen = new Set();
  p.rooms = list.map((r) => {
    check(r && typeof r === "object", "Invalid room");
    const key = r.key || randomUUID();
    check(/^[\w-]{1,70}$/.test(key) && !seen.has(key), "Invalid room ID");
    seen.add(key);
    const beds = Number(r.beds),
      rent = Number(r.rent),
      deposit = Number(r.deposit ?? 0),
      autoExclusive = r.exclusive === "" || r.exclusive == null || r.autoExclusive === true,
      exclusive = rates({ ...r, beds, rent, autoExclusive }).exclusive;
    const old = !p.isNew && rooms(p).find((x) => x.key === key);
    check(
      ["boys", "girls", "coed"].includes(r.preference) || (old && !old.preference && !r.preference),
      "Select Boys Only, Girls Only or Co-ed for each room.",
    );
    check(Number.isFinite(deposit) && deposit >= 0 && deposit <= 1e8, "Check the security deposit");
    check(
      typeof r.name === "string" &&
        r.name.trim() &&
        r.name.length <= 100 &&
        Number.isInteger(beds) &&
        beds >= 1 &&
        beds <= 100,
      "Check room name and capacity",
    );
    check(
      [rent, exclusive].every((x) => x > 0 && x <= 1e8 && Number.isFinite(x)),
      "Check monthly rent",
    );
    check(
      ["bed", "exclusive", "both"].includes(r.mode) &&
        ["open", "maintenance", "inactive"].includes(r.state),
      "Invalid room settings",
    );
    for (const [a, b] of [
      [r.from, r.until],
      [r.maintenanceFrom, r.maintenanceUntil],
    ])
      if (a || b) {
        check(a && b, "Enter both dates");
        period(a, b);
      }
    return {
      ...r,
      key,
      beds,
      rent,
      exclusive,
      autoExclusive,
      deposit,
      preference: r.preference || undefined,
    };
  });
  p.price = Math.min(...p.rooms.flatMap((r) => options(r, r.beds).map((o) => o.price)));
  p.capacity = p.rooms[0].beds + " Sharing";
}
// A legacy confirmed stay without a usable end needs explicit owner checkout.
function stayEnd(b) {
  return +b.checkOut > +b.checkIn ? +b.checkOut : Infinity;
}
function overlappingEnd(start) {
  return { $or: [
    { checkOut: { $gt: new Date(start) } },
    { status: "confirmed", $expr: { $or: [
      { $ne: [{ $type: "$checkOut" }, "date"] },
      { $lte: ["$checkOut", "$checkIn"] },
    ] } },
  ] };
}
function load(room, bookings, start, end, overview = false) {
  const changes = [];
  let exclusive = false,
    tenants = 0;
  for (const b of bookings) {
    if (
      b.status !== "confirmed" ||
      (b.roomKey || "main") !== room.key ||
      +b.checkIn >= end ||
      stayEnd(b) <= start
    )
      continue;
    tenants++;
    const full = b.mode !== "bed";
    exclusive ||= full;
    const n = full ? room.beds : 1;
    changes.push([Math.max(start, +b.checkIn), n], [Math.min(end, stayEnd(b)), -n]);
  }
  let used = 0,
    peak = 0;
  for (const [, n] of changes.sort((a, b) => a[0] - b[0] || a[1] - b[1])) {
    used += n;
    peak = Math.max(peak, used);
  }
  const calendarEnd = overview ? start + day : end;
  const maintenance =
    room.state === "maintenance" ||
    !!(
      room.maintenanceFrom &&
      Date.parse(room.maintenanceFrom) < calendarEnd &&
      Date.parse(room.maintenanceUntil) > start
    );
  const closed =
    room.state === "inactive" ||
    maintenance ||
    Date.parse(room.from) > start ||
    Date.parse(room.until) < calendarEnd;
  return {
    peak,
    exclusiveReserved: exclusive ? room.beds : 0,
    tenants,
    closed,
    maintenance,
    free: closed ? 0 : Math.max(0, room.beds - peak),
  };
}
function present(doc, bookings, range = searchRange(), ownerId) {
  const p = doc.toObject ? doc.toObject() : { ...doc };
  p.enabled = p.available && !p.archived;
  p.rooms = rooms(p).map((r) => {
    const x = load(r, bookings, ...range);
    if (!p.enabled || (r.mode === "exclusive" && x.free < r.beds)) x.free = 0;
    const status =
      !p.enabled || r.state === "inactive"
        ? "Inactive"
        : x.maintenance
          ? "Under maintenance"
          : x.closed
            ? "Unavailable"
            : !x.free
              ? "Fully booked"
              : x.peak
                ? "Partially booked"
                : "Available";
    const pending = bookings.filter(
      (b) =>
        b.status === "pending" &&
        (b.roomKey || "main") === r.key &&
        +b.checkIn < range[1] &&
        +b.checkOut > range[0],
    ).length;
    const info = { ...r, ...x, status, pending, options: options(r, x.free) };
    if (ownerId && String(p.owner?._id || p.owner) === String(ownerId)) {
      info.stays = bookings
        .filter((b) => String(b.owner) === String(ownerId) && (b.roomKey || "main") === r.key)
        .map(
          ({ _id, tenant, status, createdAt, checkIn, checkOut, amount, mode, cancellation }) => ({
            _id,
            student: tenant?.name,
            status,
            createdAt,
            checkIn,
            checkOut,
            amount,
            mode,
            cancellation,
          }),
        );
    }
    return info;
  });
  p.available = p.rooms.some((r) => r.free);
  const hasBooking = p.rooms.some((r) => r.peak > 0 && !r.closed);
  p.status = !p.enabled
    ? "Inactive"
    : p.available
      ? hasBooking
        ? "Partially booked"
        : "Available"
      : hasBooking
        ? "Fully booked"
        : "Unavailable";
  p.offer = p.rooms
    .flatMap((room) => room.options.filter((o) => o.available).map((o) => ({ ...o, room })))
    .sort((a, b) => a.price - b.price)[0];
  if (p.offer) p.price = p.offer.price;
  return p;
}
async function hydrate(list, range = searchRange(), ownerId) {
  const query = Booking.find({
    property: { $in: list.map((p) => p._id) },
    status: { $in: ["pending", "confirmed"] },
    checkIn: { $lt: range[1] },
    ...overlappingEnd(range[0]),
  }).select("property status checkIn checkOut mode roomKey");
  if (ownerId)
    query.select("owner tenant createdAt amount cancellation").populate("tenant", "name");
  const all = await query.lean();
  const groups = new Map();
  for (const row of all) {
    const id = String(row.property);
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(row);
  }
  return list.map((p) => present(p, groups.get(String(p._id)) || [], range, ownerId));
}
function quote(p, bs, key, mode, a, b) {
  const r = rooms(p).find((x) => x.key === key);
  check(r && p.available && !p.archived, "Room is unavailable", 409);
  check(
    ["bed", "exclusive"].includes(mode) && (r.mode === mode || r.mode === "both"),
    "Booking mode unavailable",
    409,
  );
  const reserved = mode === "bed" ? 1 : r.beds;
  check(
    load(r, bs, a, b).free >= reserved,
    "Insufficient beds for these dates. Choose another room or period.",
    409,
  );
  return {
    roomName: r.name,
    deposit: r.deposit || 0,
    roomKey: key,
    mode,
    reserved,
    amount: rates(r)[mode],
    preference: r.preference,
  };
}
async function guard(p) {
  const active = await Booking.find({
    property: p._id,
    status: { $in: ["confirmed", "pending"] },
    ...overlappingEnd(Date.now()),
  });
  for (const b of active) {
    const r = rooms(p).find((x) => x.key === (b.roomKey || "main"));
    check(
      r && p.available && !p.archived,
      "Resolve active bookings and requests before closing this listing or removing a room.",
      409,
    );
    const x = load(r, active, +b.checkIn, stayEnd(b));
    check(
      !x.closed &&
        x.peak <= r.beds &&
        (!b.mode || r.mode === "both" || r.mode === b.mode) &&
        (b.mode !== "exclusive" || b.reserved === r.beds),
      "These settings conflict with an active stay or request.",
      409,
    );
  }
}
// Serialize inventory writes across API processes, including on standalone MongoDB.
// Never expire a live writer's lock mid-operation.
async function locked(id, fn) {
  check(typeof id === "string" || id?.constructor?.name === "ObjectId", "Invalid listing");
  const token = randomUUID();
  const p = await Property.findOneAndUpdate(
    { _id: id, writing: null },
    { $set: { writing: token } },
    { timestamps: false },
  );
  check(p, "Listing busy or missing. Please retry.", 409);
  try {
    return await fn(p);
  } finally {
    await Property.updateOne(
      { _id: id, writing: token },
      { $unset: { writing: 1 } },
      { timestamps: false },
    );
  }
}
module.exports = {
  overlappingEnd,
  eligible,
  searchRange,
  check,
  iso,
  period,
  rooms,
  configure,
  load,
  present,
  hydrate,
  quote,
  guard,
  locked,
};
