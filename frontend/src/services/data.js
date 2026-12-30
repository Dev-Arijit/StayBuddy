import { useEffect, useState } from "react";
import API from "./api";
export const money = (n) => "₹" + Number(n).toLocaleString("en-IN");
export const date = (d) =>
  new Date(d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
export const preferences = { boys: "Boys Only", girls: "Girls Only", coed: "Co-ed / Unisex" };
export const types = ["Room", "PG", "Hostel", "Apartment", "Studio"];
export const capacity = ["Single Room", "Shared Room", "2 Sharing", "3 Sharing", "4 Sharing"];
export const quantity = (n, unit) => n + " " + unit + (n === 1 ? "" : "s");
export const occupancy = (beds) => (beds > 1 ? beds + "-person shared room" : "Single room");
export const roomLabel = (name) => (/^\d+ sharing$/i.test(name) ? occupancy(parseInt(name)) : name);
export const optionLabel = (mode) => (mode === "bed" ? "One bed" : "Entire room · solo use");
export function offersFor(rooms) {
  return rooms
    .flatMap((r) =>
      r.options.map(({ mode, price, available }) => ({
        room: r,
        preference: r.preference,
        id: r.key + ":" + mode,
        mode,
        roomKey: r.key,
        expected: price,
        expectedDeposit: r.deposit || 0,
        name: roomLabel(r.name),
        beds: r.beds,
        free: r.free,
        status: r.status,
        amenities: r.amenities,
        ok: available,
      })),
    )
    .sort((a, b) => Number(b.ok) - Number(a.ok) || a.expected - b.expected);
}
export const amenities = [
  "WiFi",
  "AC",
  "Furnished",
  "Attached Bathroom",
  "Kitchen",
  "Laundry",
  "Power Backup",
  "Parking",
  "Meals",
  "Security",
  "Bike Storage",
  "Pet Friendly",
  "High-Speed WiFi",
  "Air Conditioning",
  "In-unit Laundry",
  "Full Kitchen",
  "High-Speed Wi-Fi",
  "On-site Gym",
  "Parking Space",
];
export const errorText = (e) =>
  (e.response?.status < 500 && e.response.data?.message) ||
  "Couldn’t connect to StayBuddy. Please try again.";
export const ownerLink = (user) =>
  user?.role === "owner" ? "/owner/properties/add" : user ? "/owners" : "/signup/owner";
// Share in-flight reads across mounts. A property GET also counts a view.
const pending = new Map();
function read(url, id) {
  if (!pending.has(id))
    pending.set(
      id,
      API.get(url)
        .then((r) => r.data.data)
        .finally(() => pending.delete(id)),
    );
  return pending.get(id);
}
let generation = 0;
const revision = new WeakMap();
function revisionFor(event) {
  if (!revision.has(event)) revision.set(event, ++generation);
  return revision.get(event);
}
export function useData(path) {
  const [version, refresh] = useState(0);
  const [state, set] = useState({});
  const token = localStorage.getItem("token");
  const key = path + "#" + version + "#" + token;
  useEffect(() => {
    if (!path) return;
    let alive = true;
    read(path, key + "#" + generation).then(
      (data) => {
        if (alive && !seq) set({ key, data });
      },
      (e) => {
        if (alive && !seq) set({ key, error: errorText(e) });
      },
    );
    let seq = 0;
    async function sync(event) {
      const { detail } = event;
      if (detail === "inventory" && !/^\/(properties|bookings|users\/dashboard)/.test(path)) return;
      if (detail === "profile" && path !== "/users/dashboard") return;
      if (detail === "history" && !["/bookings/my", "/community/notifications"].includes(path))
        return;
      if (detail === "chat" && !path.startsWith("/community")) return;
      if (detail === "notice" && path !== "/community/notifications") return;
      const current = ++seq;
      try {
        const url = /^\/properties\/[a-f0-9]{24}(\?|$)/i.test(path)
          ? path + (path.includes("?") ? "&" : "?") + "refresh=1"
          : path;
        const data = await read(url, key + "#event" + revisionFor(event));
        if (alive && current === seq) set({ key, data });
      } catch (e) {
        if (alive && current === seq)
          set((prev) =>
            prev.key === key && prev.data !== undefined ? prev : { key, error: errorText(e) },
          );
      }
    }
    window.addEventListener("stay-update", sync);
    return () => {
      window.removeEventListener("stay-update", sync);
      alive = false;
    };
  }, [path, key]);
  return { ...(key === state.key ? state : {}), retry: () => refresh((n) => n + 1) };
}

export function useLive(id) {
  const [online, set] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const update = (detail) => window.dispatchEvent(new CustomEvent("stay-update", { detail }));
    const interval = setInterval(() => {
      if (!document.hidden) update("sync");
    }, 30000);
    async function connect() {
      try {
        const res = await fetch(
          API.defaults.baseURL + (id ? "/community/stream" : "/community/inventory"),
          {
            headers: id ? { Authorization: "Bearer " + localStorage.getItem("token") } : {},
            signal,
          },
        );
        if (!res.ok) throw Error();
        const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
        let buffer = "";
        while (!signal.aborted) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += value;
          const parts = buffer.split("\n\n");
          buffer = parts.pop();
          for (const part of parts)
            if (part.startsWith("data: ")) {
              set(true);
              update(part.slice(6));
            }
        }
      } catch {
        /* Retry after a network interruption. */
      }
      if (!signal.aborted) {
        set(false);
        setTimeout(() => {
          if (!signal.aborted) connect();
        }, 3000);
      }
    }
    connect();
    const resume = () => {
      if (!document.hidden) update("sync");
    };
    document.addEventListener("visibilitychange", resume);
    return () => {
      document.removeEventListener("visibilitychange", resume);
      controller.abort();
      clearInterval(interval);
    };
  }, [id]);
  return online;
}

export async function markNotification(id) {
  await API.put("/community/notifications", { id });
  window.dispatchEvent(new CustomEvent("stay-update", { detail: "notice" }));
}
