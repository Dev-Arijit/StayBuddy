const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const { reconcile } = require("../bookingLifecycle");

test("checkout, concurrent reconciliation and private archival", {
  skip: process.env.STAY_TEST !== "isolated" ||
    process.env.MONGO_URI !== "mongodb://127.0.0.1:27194/stay_lifecycle_test",
}, async t => {
  await mongoose.connect(process.env.MONGO_URI);
  t.after(() => mongoose.disconnect());
  async function call(token, path, body, method = body ? "POST" : "GET", failure) {
    const response = await fetch("http://localhost:5189/api/" + path, {
      method, headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await response.json();
    assert.ok(failure ? response.status === failure : response.ok, path + " " + json.message);
    return json.data;
  }
  const uid = Date.now();
  const register = async (role, name) => (await call("", "auth/register", {
    name, email: name + uid + "@example.test", password: "demo-only", role,
  })).token;
  const host = await register("owner", "Host");
  const other = await register("owner", "Other");
  const a = await register("student", "First");
  const b = await register("student", "Second");
  const room = { key: "main", name: "East", beds: 2, mode: "both", preference: "coed",
    state: "open", rent: 3500, exclusive: 6200, deposit: 600 };
  const pid = (await call(host, "properties", { title: "Checkout test", location: "Haldia", rooms: [room] }))._id;
  const request = (user, mode = "bed", year = 2036) => call(user, "bookings", {
    propertyId: pid, mode, checkIn: year + "-01-01", checkOut: year + "-03-01",
  });
  const decide = (row, status = "confirmed", error, confirmCheckout = false, user = host) =>
    call(user, "bookings/" + row._id + "/status", { status, confirmCheckout }, "PUT", error);
  const hide = (user, row, error) => call(user, "bookings/" + row._id + "/history", undefined, "DELETE", error);
  const available = async start => (await call("", "properties?start=" + start))
    .find(p => p._id === pid)?.offer.room.free || 0;
  const get = row => Booking.findById(row._id).lean();
  const one = await request(a);
  await hide(a, one, 409);
  await decide(one);
  await hide(a, one, 409);
  await decide(one, "completed", 409, true);
  const two = await request(b);
  await decide(two);
  const future = await request(a, "exclusive", 2038);
  await decide(future);
  assert.equal(await available("2036-01-02"), 0);
  await Booking.updateOne({ _id: one._id }, { checkIn: new Date("2020-01-01"), checkOut: new Date("2020-02-01") });
  await reconcile({ dryRun: true });
  assert.equal((await get(one)).status, "confirmed");
  await Promise.all([reconcile(), reconcile()]);
  await reconcile();
  assert.equal((await get(one)).status, "completed");
  assert.equal((await get(one)).events.filter(e => e.status === "completed").length, 1);
  assert.equal((await get(two)).status, "confirmed");
  assert.equal(await available("2036-01-02"), 1);
  assert.equal(await available("2038-01-02"), 0);
  assert.equal((await call(host, "properties/owner/me?start=2036-01-02")).find(p => p._id === pid).rooms[0].free, 1);
  const rejected = await request(a);
  await decide(rejected, "rejected");
  const cancelled = await request(a);
  await decide(cancelled, "cancelled");
  for (const row of [one, rejected, cancelled]) {
    await hide(b, row, 409);
    await hide(host, row, 403);
    await hide(a, row);
    await hide(a, row, 409);
    assert.ok(!(await call(a, "bookings/my")).some(x => x._id === row._id));
    assert.equal((await call(host, "bookings/owner")).find(x => x._id === row._id).amount, 3500);
    assert.equal(await available("2036-01-02"), 1);
  }
  const solo = await request(b, "exclusive", 2037);
  await decide(solo);
  await Booking.updateOne({ _id: solo._id }, { checkIn: new Date("2021-01-01"), checkOut: new Date("2021-02-01") });
  await reconcile();
  assert.equal((await get(solo)).status, "completed");
  assert.equal(await available("2037-01-02"), 2);
  assert.equal(await available("2038-01-02"), 0);
  await Booking.updateOne({ _id: two._id }, { checkIn: new Date("2025-01-01"), $unset: { checkOut: 1 } });
  await reconcile();
  assert.equal((await get(two)).status, "confirmed");
  assert.equal(await available("2036-01-02"), 1);
  await decide(two, "completed", 403, true, other);
  await decide(two, "completed", 409);
  await decide(two, "completed", undefined, true);
  assert.ok((await get(two)).completedAt);
  const legacy = await request(b, "bed", 2039);
  await decide(legacy);
  await Booking.collection.updateOne({ _id: new mongoose.Types.ObjectId(legacy._id) },
    { $set: { checkIn: new Date("2025-01-01"), checkOut: "unknown" } });
  const audit = await reconcile({ audit: true });
  assert.ok(audit.review.some(r => String(r.id) === legacy._id));
  assert.equal((await get(legacy)).status, "confirmed");
  await decide(legacy, "completed", undefined, true);
  assert.equal((await get(legacy)).checkOut, "unknown");
  const ended = await request(a, "bed", 2040);
  await decide(ended);
  await call(a, "bookings/" + ended._id + "/cancel", {}, "PUT");
  const boundary = new Date("2023-03-01");
  await Booking.updateOne({ _id: ended._id }, { checkIn: new Date("2023-02-01"), checkOut: boundary });
  await reconcile({ now: new Date(+boundary - 1) });
  assert.equal((await get(ended)).status, "confirmed");
  await reconcile({ now: boundary });
  const past = await get(ended);
  assert.equal(past.status, "completed");
  assert.equal(past.cancellation, "expired");
  assert.equal(+past.completedAt, +boundary);
  assert.equal(past.requests.length, 1);
  assert.equal(await available("2036-01-02"), 2);
});
