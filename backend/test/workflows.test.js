const test = require("node:test");
const assert = require("node:assert/strict");
const { load, period, present } = require("../inventory");
test("legacy occupancy ignores stale counters and retains owner closures", () => {
  const p = { available: true, capacity: "2 Sharing", price: 3500, free: 2 };
  const stay = {
    status: "confirmed",
    checkIn: new Date("2038-01-01"),
    checkOut: new Date("2038-03-01"),
  };
  const range = period("2038-01-12");
  const r = present(p, [stay], range).rooms[0];
  assert.equal(r.free, 0);
  assert.equal(r.exclusiveReserved, 2);
  assert.equal(r.options[1].price, 7000);
  assert.equal(r.preference, undefined);
  assert.equal(present(p, [{ ...stay, mode: "bed" }], range).rooms[0].free, 1);
  assert.equal(present({ ...p, available: false }, [], range).available, false);
  assert.equal(present(p, [{ ...stay, status: "completed" }], range).rooms[0].free, 2);
});
test("peak occupancy excludes adjacent and pending bookings", () => {
  const dates = period("2031-01-01", "2031-01-04");
  const room = { beds: 2, key: "main" };
  const rows = [1, 2, 3].map((d) => ({
    status: "confirmed",
    mode: "bed",
    checkIn: new Date("2031-01-0" + d),
    checkOut: new Date("2031-01-0" + (d + 1)),
  }));
  assert.equal(load(room, [...rows, { ...rows[0], status: "pending" }], ...dates).free, 1);
  assert.equal(load(room, [...rows, { ...rows[0], mode: "exclusive" }], ...dates).peak, 3);
  assert.equal(
    load({ ...room, maintenanceFrom: "2031-01-02", maintenanceUntil: "2031-01-04" }, [], ...dates)
      .free,
    0,
  );
});
test(
  "isolated local booking and messaging API",
  { skip: process.env.STAY_TEST !== "isolated" },
  async () => {
    const uid = Date.now();
    const call = async (token, path, body, method = body ? "POST" : "GET", expected) => {
      const res = await fetch("http://localhost:5189/api/" + path, {
        method,
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      assert.ok(
        expected ? res.status === expected : res.ok,
        path + " " + res.status + " " + json.message,
      );
      return json.data;
    };
    const register = async (role, n) =>
      (
        await call("", "auth/register", {
          name: role + n,
          email: uid + "-" + n + "@example.test",
          password: "demo-only",
          role,
        })
      ).token;
    const support = {
      name: "Student",
      email: "student@example.test",
      message: "Question about a stay",
    };
    await call("", "community/support", { ...support, email: "invalid" }, "POST", 400);
    assert.ok((await call("", "community/support", support)).id);
    const owner = await register("owner", 1),
      a = await register("student", 2),
      b = await register("student", 3),
      other = await register("owner", 4);
    const room = {
      key: "main",
      name: "East",
      beds: 2,
      rent: 3500,
      deposit: 1200,
      mode: "both",
      preference: "girls",
      state: "open",
    };
    const create = async (beds) =>
      (
        await call(owner, "properties", {
          title: "Test " + uid,
          location: "Haldia",
          rooms: [{ ...room, beds }],
        })
      )._id;
    let id = await create(2);
    const discover = async (preference = "") =>
      (await call("", "properties?preference=" + preference)).find((p) => p._id === id);
    const managed = async (user) =>
      (await call(user, "properties/owner/me")).find((p) => p._id === id);
    const archive = (user, r, expected) =>
      call(user, "bookings/" + r._id + "/history", undefined, "DELETE", expected);
    const cancellation = (user, r, action, ticket, expected) =>
      call(
        user,
        "bookings/" + r._id + "/cancel",
        { action, requestId: ticket?.requestId, reason: "reason " + action },
        "PUT",
        expected,
      );
    assert.equal((await discover("girls")).offer.room.preference, "girls");
    assert.equal(await discover("boys"), undefined);
    assert.equal(await managed(other), undefined);
    const request = (user, mode = "bed", expected) =>
      call(
        user,
        "bookings",
        { propertyId: id, checkIn: "2036-01-01", checkOut: "2036-03-01", mode },
        "POST",
        expected,
      );
    const decide = (r, status = "confirmed", expected) =>
      call(owner, "bookings/" + r._id + "/status", { status }, "PUT", expected);
    const cancel = (user, r) => call(user, "bookings/" + r._id + "/cancel", {}, "PUT");
    const find = async (start = "2036-01-01") =>
      (await call(a, "properties?start=" + start)).find((p) => p._id === id);
    await call(
      a,
      "bookings",
      { propertyId: id, checkIn: "2036-01-01", checkOut: "2036-03-01", expectedDeposit: 5 },
      "POST",
      409,
    );
    await request(a, "bed", 409);
    await call(owner, "bookings/my", undefined, "GET", 403);
    await call(a, "bookings/owner", undefined, "GET", 403);
    await call(a, "users/wishlist/" + id, { saved: true }, "PUT");
    await call(a, "users/wishlist/" + id, { saved: true }, "PUT");
    assert.equal((await call(a, "users/dashboard")).wishlist.length, 1);
    assert.equal((await call(b, "users/dashboard")).wishlist.length, 0);
    await call(a, "users/wishlist/" + id, { saved: false }, "PUT");
    assert.equal((await call(a, "users/dashboard")).wishlist.length, 0);
    await call(a, "users/profile", { gender: "male" }, "PUT");
    await request(a, "bed", 409);
    for (const user of [a, b]) await call(user, "users/profile", { gender: "female" }, "PUT");
    const x = await request(a);
    assert.equal((await managed(owner)).rooms[0].pending, 1);
    await archive(a, x, 409);
    assert.equal(x.deposit, 1200);
    await request(a, "bed", 409);
    assert.equal((await find()).rooms[0].free, 2);
    await decide(x);
    await decide(x, "completed", 409);
    await archive(a, x, 409);
    assert.equal((await discover()).offer.room.free, 1);
    assert.equal(
      (await discover()).offer.room.options.find((o) => o.mode === "exclusive").available,
      false,
    );
    assert.equal((await managed(owner)).rooms[0].stays[0].student, "student2");
    assert.ok(!JSON.stringify(await discover()).includes("student2"));
    assert.ok(!(await call(b, "bookings/my")).some((z) => z._id === x._id));
    await cancellation(other, x, "approve", null, 403);
    await cancellation(b, x, "request", null, 403);
    assert.equal((await find()).offer.room.status, "Partially booked");
    assert.ok(
      !(await call(a, "properties?mode=exclusive&start=2036-01-01")).some((p) => p._id === id),
    );
    assert.equal((await find()).rooms[0].free, 1);
    await call(other, "properties/" + id, { title: "wrong" }, "PUT", 403);
    await call(
      owner,
      "properties/" + id,
      { rooms: [{ ...room, rent: 4000, deposit: 1400, preference: "coed", exclusive: 7600 }] },
      "PUT",
    );
    assert.equal((await discover("coed")).price, 4000);
    assert.equal((await call(a, "bookings/my"))[0].preference, "coed");
    const y = await request(b);
    assert.equal(y.amount, 4000);
    assert.equal(y.deposit, 1400);
    assert.equal((await call(a, "bookings/my"))[0].deposit, 1200);
    assert.equal((await call(a, "bookings/my"))[0].amount, 3500);
    await decide(y);
    assert.equal(await find(), undefined);
    assert.ok(await find("2036-03-01"));
    await call(owner, "properties/" + id, { rooms: [{ ...room, beds: 1 }] }, "PUT", 409);
    assert.equal(await discover(), undefined);
    const filled = (await managed(owner)).rooms[0];
    assert.equal(filled.status, "Fully booked");
    assert.deepEqual(filled.stays.map((s) => s.student).sort(), ["student2", "student3"]);
    const firstRequest = await cancel(a, x);
    assert.equal((await call(owner, "bookings/owner/stats")).stats.cancellationRequests, 1);
    assert.equal(firstRequest.status, "confirmed");
    assert.equal(firstRequest.cancellation, "pending");
    assert.equal(await discover(), undefined);
    await cancellation(a, x, "request", null, 409);
    await cancellation(a, x, "approve", firstRequest, 403);
    await cancellation(other, x, "approve", firstRequest, 403);
    await decide(x, "cancelled", 409);
    await cancellation(owner, x, "reject", firstRequest);
    const rejected = (await call(a, "bookings/my"))[0];
    assert.equal(rejected.requests[0].response, "reason reject");
    assert.equal(rejected.status, "confirmed");
    assert.equal((await managed(owner)).rooms[0].free, 0);
    assert.ok((await call(a, "community/notifications")).list.some(
      (n) => n.path === "/bookings/" + x._id && n.text.endsWith("cancellation rejected"),
    ));
    assert.equal(await discover(), undefined);
    const retry = await cancel(a, x);
    await cancellation(owner, x, "approve", firstRequest, 409);
    await cancellation(a, x, "withdraw", retry);
    assert.equal(await discover(), undefined);
    const last = await cancel(a, x);
    await cancellation(owner, x, "approve", last);
    await cancellation(owner, x, "approve", last, 409);
    assert.equal(
      (await call(a, "community/notifications")).list.filter(
        (n) => n.path === "/bookings/" + x._id && n.text.endsWith("cancellation approved"),
      ).length,
      1,
    );
    assert.equal((await find()).rooms[0].free, 1);
    await archive(b, x, 409);
    await archive(a, x);
    assert.equal((await call(a, "bookings/my")).length, 0);
    assert.ok(
      (await call(owner, "bookings/owner")).some((r) => r._id === x._id && r.amount === 3500),
    );
    assert.equal((await discover()).rooms[0].free, 1);
    await decide(y, "cancelled");
    const full = await request(a, "exclusive");
    assert.equal(full.amount, 7600);
    await decide(full);
    assert.equal(await find(), undefined);
    await request(b, "bed", 409);
    const solo = await cancel(a, full);
    const reserved = (await managed(owner)).rooms[0];
    assert.equal(reserved.exclusiveReserved, 2);
    assert.equal(reserved.tenants, 1);
    assert.equal(reserved.free, 0);
    await cancellation(owner, full, "approve", solo);
    assert.equal((await find()).rooms[0].free, 2);
    id = await create(1);
    const first = await request(a),
      second = await request(b);
    const result = await Promise.allSettled([decide(first), decide(second)]);
    assert.equal(result.filter((r) => r.status === "fulfilled").length, 1);
    assert.equal(await find(), undefined);
    const lost = result[0].status === "fulfilled" ? b : a;
    assert.ok(
      (await call(lost, "community/notifications")).list.some((n) => n.category === "Availability"),
    );
    const won = result[0].status === "fulfilled";
    const winner = won ? first : second;
    await cancellation(owner, winner, "approve", await cancel(won ? a : b, winner));
    assert.ok(await find());
    await decide(won ? second : first, "rejected");
    const pending = await request(a);
    await cancel(a, pending);
    assert.equal((await find()).rooms[0].free, 1);
    await decide(pending, "confirmed", 409);
    const t = await call(a, "community/threads", { property: id });
    const path = "community/threads/" + t._id;
    const m = { key: "test-key-1", text: "Is this available?" };
    await call(a, path, m);
    await call(a, path, m);
    assert.equal((await call(owner, "community/notifications")).messages, 1);
    const list = await call(owner, path);
    assert.equal(list.length, 1);
    await call(b, path, undefined, "GET", 404);
    await call(owner, path + "/read", { through: list[0]._id }, "PUT");
    assert.ok((await call(a, path))[0].seen);
    assert.equal((await call(owner, "community/notifications")).messages, 0);
    await call(owner, path, { ...m, text: "Yes" });
    const notices = await call(a, "community/notifications");
    assert.equal(notices.messages, 1);
    assert.ok(notices.list.some((n) => n.text.endsWith("confirmed")));
    assert.ok(
      (await call(owner, "community/notifications")).list.some((n) =>
        n.text.endsWith("booking request withdrawn"),
      ),
    );
    await call(a, "community/notifications", { id: "all" }, "PUT");
    assert.equal((await call(a, "community/notifications")).unread, 0);
    const multi = await call(owner, "properties", {
      title: "Multiple rooms",
      location: "Haldia",
      rooms: [
        { ...room, beds: 1 },
        {
          ...room,
          key: "second",
          name: "West",
          maintenanceFrom: "2036-01-10",
          maintenanceUntil: "2036-01-15",
        },
      ],
    });
    id = multi._id;
    const one = await request(a);
    await decide(one);
    assert.equal((await find()).offer.room.key, "second");
    assert.deepEqual(
      (await find()).rooms.map((r) => r.key),
      ["second"],
    );
    assert.equal(await find("2036-01-12"), undefined);
    await call(owner, "properties/" + id, { rooms: [{ ...room, beds: 1 }] }, "PUT");
    assert.equal(await find(), undefined);
    await call(owner, "properties/" + id, undefined, "DELETE", 409);
    await cancellation(owner, one, "approve", await cancel(a, one));
    await call(owner, "properties/" + id, undefined, "DELETE");
    assert.equal(await find(), undefined);
    assert.ok((await call(a, "bookings/my")).find((b) => b._id === one._id).property);
    await call(
      a,
      "auth/change-password",
      { currentPassword: "demo-only", newPassword: "test-changed", confirm: "test-changed" },
      "PUT",
    );
    await call(a, "auth/me", undefined, "GET", 401);
  },
);
