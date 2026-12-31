const test = require("node:test");
const assert = require("node:assert/strict");
const sharp = require("sharp");
const isolated = process.env.STAY_TEST === "isolated";
const endpoint = "http://localhost:5189/api/";

async function call(token, path, body, method = body ? "POST" : "GET", status) {
  const file = body instanceof FormData;
  const res = await fetch(endpoint + path, {
    method,
    headers: { Authorization: "Bearer " + token, ...(file ? {} : { "Content-Type": "application/json" }) },
    body: file ? body : JSON.stringify(body),
  });
  const json = await res.json();
  assert.ok(status ? res.status === status : res.ok, path + " " + res.status + " " + json.message);
  return json.data ?? json;
}
async function register(role) {
  const email = crypto.randomUUID() + "@example.test";
  const { user, token } = await call("", "auth/register", { name: "Account test", email, role, password: "demo-only" });
  return { email, token, user };
}
const me = (token) => call(token, "auth/me");
const preferences = (token, body) => call(token, "users/preferences", body, "PATCH");

test("account permissions, persistence and session rotation", { skip: !isolated }, async () => {
  const stranger = await register("student");
  await call("", "users/profile", { name: "Denied" }, "PUT", 401);
  await call("", "users/preferences", { theme: "dark" }, "PATCH", 401);
  await call("", "users/avatar", undefined, "DELETE", 401);
  await call("", "auth/change-password", {}, "PUT", 401);
  for (const role of ["student", "owner"]) {
    const { token, email } = await register(role);
    for (const field of ["_id", "userId", "role", "password", "avatar", "email", "verified", "sessionVersion"]) {
      await call(token, "users/profile", { name: "Denied", [field]: stranger.user._id }, "PUT", 400);
    }
    assert.equal((await me(stranger.token)).name, "Account test");
    assert.equal((await me(token)).name, "Account test");
    await call(token, "users/profile", { phone: "abc" }, "PUT", 400);
    await call(token, "users/profile", { name: "  " }, "PUT", 400);
    const fields = { name: "Updated Name", location: "Haldia", phone: "1234567890", bio: "Hello",
      ...(role === "student" ? { college: "Example College", gender: "female" } : { businessName: "Example Rooms" }) };
    await call(token, "users/profile", fields, "PUT");
    await preferences(token, { theme: "dark", messages: false });
    const profile = await me(token);
    for (const [key, value] of Object.entries(fields)) assert.equal(profile[key], value);
    for (const key of ["password", "avatarKey", "sessionVersion"]) assert(!Object.hasOwn(profile, key));
    const change = (currentPassword, newPassword, confirm, expected) =>
      call(token, "auth/change-password", { currentPassword, newPassword, confirm }, "PUT", expected);
    await change("wrong", "new-test", "new-test", 400);
    await change("demo-only", "new-test", "no-match", 400);
    await change("demo-only", "abc", "abc", 400);
    const rotated = await change("demo-only", "new-test", "new-test");
    assert.equal((await me(rotated.token)).name, fields.name);
    await call(token, "auth/me", undefined, "GET", 401);
    await call("", "auth/login", { email, password: "demo-only" }, "POST", 400);
    const login = await call("", "auth/login", { email, password: "new-test" });
    assert.equal(login.user.notifications.messages, false);
    assert.equal(login.user.theme, "dark");
    assert.equal(login.user.name, fields.name);
  }
});

test("in-app preferences affect future alerts without hiding chat or old receipts", { skip: !isolated }, async () => {
  const { token: host } = await register("owner");
  const { token: student } = await register("student");
  const alerts = (token) => call(token, "community/notifications");
  const property = await call(host, "properties", { title: "Example", location: "Haldia",
    rooms: [{ key: "main", name: "East", beds: 2, mode: "both", state: "open", preference: "coed", rent: 4000 }] });
  const { _id } = await call(student, "community/threads", { property: property._id });
  const message = () => call(student, "community/threads/" + _id, { text: "Test", key: crypto.randomUUID() });
  await message();
  await preferences(host, { messages: false, requests: false, cancellations: false });
  await preferences(student, { confirmations: false, cancellations: false });
  await message();
  const book = await call(student, "bookings", { propertyId: property._id, mode: "bed",
    checkIn: "2036-02-01", checkOut: "2036-04-01" });
  const path = "bookings/" + book._id;
  await call(host, path + "/status", { status: "confirmed" }, "PUT");
  const ticket = await call(student, path + "/cancel", {}, "PUT");
  await call(host, path + "/cancel", { requestId: ticket.requestId, action: "approve" }, "PUT");
  assert.equal((await alerts(student)).unread, 0);
  assert.equal((await alerts(host)).unread, 1);
  assert.equal((await alerts(host)).messages, 2);
  await preferences(host, { messages: true, requests: true, cancellations: true });
  assert.equal((await alerts(host)).unread, 1);
  await message();
  assert.equal((await alerts(host)).unread, 2);
});

test("photo validation, replacement, retention on error and removal", { skip: !isolated }, async () => {
  for (const role of ["owner", "student"]) {
    const { token } = await register(role);
    const upload = (bytes, type, expected) => {
      const form = new FormData();
      form.set("avatar", new Blob([bytes], { type }), "photo");
      return call(token, "users/avatar", form, "POST", expected);
    };
    let previous;
    for (const format of ["png","jpeg","webp"]) {
      const bytes = await sharp({ create: { width: 40, height: 60, channels: 3, background: "blue" } })
        .toFormat(format).toBuffer();
      const { avatar } = await upload(bytes, "image/" + format);
      assert(avatar && avatar !== previous);
      assert.equal((await me(token)).avatar, avatar);
      previous = avatar;
    }
    await upload("invalid", "image/png", 400);
    await upload("invalid", "text/plain", 400);
    await upload(new Uint8Array(5 * 1024 * 1024 + 1), "image/png", 413);
    assert.equal((await me(token)).avatar, previous);
    await call(token, "users/avatar", undefined, "DELETE");
    assert.equal((await me(token)).avatar, "");
  }
});
