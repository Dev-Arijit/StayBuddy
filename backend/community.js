const { muted } = require("./account");
const router = require("express").Router();
const mongoose = require("mongoose");
const { Schema } = mongoose;
const id = Schema.Types.ObjectId;
const Property = require("./models/Property"),
  Booking = require("./models/Booking");
const { emit, connect } = require("./live");
const { check } = require("./inventory");
const schema = new Schema(
  {
    property: { type: id, ref: "Property" },
    student: { type: id, ref: "User" },
    owner: { type: id, ref: "User" },
  },
  { timestamps: true },
);
schema.index({ property: 1, student: 1, owner: 1 }, { unique: true });
schema.index({ owner: 1, updatedAt: -1 });
schema.index({ student: 1, updatedAt: -1 });
const Thread = mongoose.model("Conversation", schema);
const messages = new Schema(
  { thread: id, sender: id, to: id, muted: { type: Boolean, select: false }, text: String, key: String, seen: Date },
  { timestamps: true },
);
messages.index({ thread: 1, sender: 1, key: 1 }, { unique: true });
messages.index({ thread: 1, _id: -1 });
messages.index({ to: 1, seen: 1 });
const Message = mongoose.model("Message", messages);
const reads = new Schema({ user: id, event: String });
reads.index({ user: 1, event: 1 }, { unique: true });
const Read = mongoose.model("NotificationRead", reads);
const SupportRequest = mongoose.model(
  "SupportRequest",
  new Schema(
    {
      name: { type: String, required: true, maxlength: 100 },
      email: { type: String, required: true, maxlength: 254 },
      message: { type: String, required: true, maxlength: 2000 },
    },
    { timestamps: true },
  ),
);
router.post("/support", async (req, res) => {
  const fields = ["name", "email", "message"].map((k) =>
    typeof req.body?.[k] === "string" ? req.body[k].trim() : "",
  );
  const [name, email, message] = fields;
  check(name && name.length <= 100, "Enter your name.");
  check(
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254,
    "Enter a valid email address.",
  );
  check(
    message.length >= 10 && message.length <= 2000,
    "Enter a message of 10 to 2,000 characters.",
  );
  const ticket = await SupportRequest.create({ name, email, message });
  res.status(201).json({ success: true, data: { id: ticket.id } });
});
router.get("/inventory", connect);
router.use(require("./middleware/authMiddleware").protect);
router.get("/stream", connect);
const member = (u) => ({ [u.role]: u._id });
async function thread(req) {
  const t = await Thread.findOne({ _id: req.params.id, ...member(req.user) });
  check(t, "Conversation not found", 404);
  return t;
}
const send = (res, data) => res.json({ success: true, data });
router.post("/threads", async (req, res) => {
  const { property, booking } = req.body;
  let pair;
  if (booking) {
    const b = await Booking.findOne({
      _id: booking,
      [req.user.role === "owner" ? "owner" : "tenant"]: req.user._id,
    });
    check(b, "Booking not found", 404);
    pair = { property: b.property, student: b.tenant, owner: b.owner };
  } else {
    check(req.user.role === "student", "Student account required", 403);
    const p = await Property.findOne({ _id: property, archived: { $ne: true } });
    check(p, "Property unavailable", 404);
    pair = { property: p._id, student: req.user._id, owner: p.owner };
  }
  send(
    res,
    await Thread.findOneAndUpdate(
      pair,
      { $setOnInsert: pair },
      { upsert: true, returnDocument: "after" },
    ),
  );
});
router.get("/threads", async (req, res) => {
  const list = await Thread.find(member(req.user))
    .populate("student owner", "name avatar")
    .populate("property", "title")
    .sort({ updatedAt: -1 })
    .lean();
  send(
    res,
    await Promise.all(
      list.map(async (t) => ({
        ...t,
        last: await Message.findOne({ thread: t._id }).sort({ _id: -1 }),
        unread: await Message.countDocuments({ thread: t._id, to: req.user._id, seen: null }),
      })),
    ),
  );
});
router.get("/threads/:id", async (req, res) => {
  const t = await thread(req);
  const query = { thread: t._id };
  if (req.query.before) query._id = { $lt: req.query.before };
  send(res, (await Message.find(query).sort({ _id: -1 }).limit(40)).reverse());
});
router.post("/threads/:id", async (req, res) => {
  const t = await thread(req),
    sender = req.user._id,
    to = req.user.role === "student" ? t.owner : t.student;
  const { text, key } = req.body;
  check(
    typeof text === "string" &&
      text.trim() &&
      text.length <= 2000 &&
      typeof key === "string" &&
      /^[\w-]{8,80}$/.test(key),
    "Check message length or ID",
  );
  const filter = { thread: t._id, sender, key };
  const result = await Message.updateOne(
    filter,
    { $setOnInsert: { ...filter, text: text.trim(), to, muted: await muted(to, "messages") } },
    { upsert: true },
  );
  if (result.upsertedCount) {
    await Thread.updateOne({ _id: t.id }, { $set: { updatedAt: new Date() } });
    emit("chat", sender, to);
  }
  send(res, await Message.findOne(filter));
});
router.put("/threads/:id/read", async (req, res) => {
  const t = await thread(req);
  const changed = await Message.updateMany(
    { thread: t._id, to: req.user._id, seen: null, _id: { $lte: req.body.through } },
    { $set: { seen: new Date() } },
  );
  if (changed.modifiedCount) emit("chat", t.student, t.owner);
  send(res, true);
});
// Source events are persisted atomically on the booking or message. Only read receipts need a second write.
async function feed(u) {
  const [bookings, msgs, read] = await Promise.all([
    Booking.find({
      ...(u.role === "student" ? { hiddenByStudentAt: null } : {}),
      $or: [{ "events.recipient": u._id }, { "conflicts.recipient": u._id }],
    }).select("title events._id events.status events.at events.recipient +events.muted +conflicts"),
    Message.find({ to: u._id, muted: { $ne: true } }).select("thread createdAt seen"),
    Read.distinct("event", { user: u._id }),
  ]);
  const seen = new Set(read);
  const entries = bookings.flatMap((b) =>
    b.events
      .filter((e) => !e.muted && String(e.recipient) === u.id)
      .map((e) => ({
        id: e.id,
        at: e.at,
        category: "Booking",
        text: (b.title || "Booking") + " · " + e.status,
        path: "/bookings/" + b.id,
      })),
  );
  for (const b of bookings)
    for (const c of b.conflicts || [])
      if (String(c.recipient) === u.id)
        entries.push({
          id: c.id,
          at: c.at,
          category: "Availability",
          text: b.title + " · No longer available for your dates. Request remains pending.",
          path: "/bookings/" + c.booking,
        });
  for (const m of msgs)
    entries.push({
      id: m.id,
      at: m.createdAt,
      category: "Message",
      text: "New message",
      path: "/messages/" + m.thread,
      read: !!m.seen,
    });
  return entries.map((e) => ({ ...e, read: e.read || seen.has(e.id) })).sort((a, b) => b.at - a.at);
}
router.get("/notifications", async (req, res) => {
  const u = req.user,
    list = await feed(u);
  send(res, {
    list,
    unread: list.filter((e) => !e.read).length,
    messages: await Message.countDocuments({ to: u._id, seen: null }),
    cancellations: await Booking.countDocuments({
      owner: u._id,
      cancellation: "pending",
      status: "confirmed",
    }),
    pending: await Booking.countDocuments({
      [u.role === "owner" ? "owner" : "tenant"]: u._id,
      status: "pending",
    }),
  });
});
router.put("/notifications", async (req, res) => {
  const entries = (await feed(req.user)).filter(
    (e) => !e.read && (req.body.id === "all" || e.id === req.body.id),
  );
  if (entries.length)
    await Read.bulkWrite(
      entries.map((e) => ({
        updateOne: {
          filter: { user: req.user._id, event: e.id },
          update: { $set: { event: e.id } },
          upsert: true,
        },
      })),
    );
  emit("notice", req.user._id);
  send(res, true);
});
module.exports = router;
