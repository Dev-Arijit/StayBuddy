import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useData } from "../../services/data";
import { Field, Result, Empty } from "../ui/Controls";
import RoomAvailability from "../RoomAvailability";
import { Photo } from "../PropertyCard";
export default function Availability() {
  const [params, set] = useSearchParams(),
    [filter, choose] = useState("");
  const start = params.get("start") || "",
    end = params.get("end") || "",
    selected = params.get("property") || "";
  const rooms = useData(
    "/properties/owner/me?start=" + encodeURIComponent(start) + "&end=" + encodeURIComponent(end),
  );
  function update(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    set(next, { replace: true });
  }
  return (
    <section className="stack">
      <div className="split">
        <Field
          label="From"
          type="date"
          value={start}
          onChange={(e) => update("start", e.target.value)}
        />
        <Field
          label="Until (checkout)"
          type="date"
          value={end}
          onChange={(e) => update("end", e.target.value)}
        />
      </div>
      <div className="between wrap">
        <small>
          {!start && !end
            ? "Peak bookings from today"
            : end
              ? "Peak bookings during the stay"
              : "Bookings on the selected date"}
        </small>
        <button
          className="link"
          onClick={() => {
            set({});
            choose("");
          }}
        >
          Reset filters
        </button>
      </div>
      <Result resource={rooms}>
        {(list) => {
          const visible = list.filter(
            (p) =>
              (!selected || p._id === selected) &&
              p.rooms.some((r) => !filter || r.status === filter),
          );
          return (
            <>
              <div className="split">
                <Field label="Property">
                  <select value={selected} onChange={(e) => update("property", e.target.value)}>
                    <option value="">All properties</option>
                    {list.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Room status">
                  <select value={filter} onChange={(e) => choose(e.target.value)}>
                    <option value="">All states</option>
                    {[
                      "Available",
                      "Partially booked",
                      "Fully booked",
                      "Inactive",
                      "Under maintenance",
                      "Unavailable",
                    ].map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </Field>
              </div>
              {!visible.length && (
                <Empty title={list.length ? "No matching rooms" : "No listings yet"} />
              )}
              {visible.map((p) => (
                <article className="panel pad stack" key={p._id}>
                  <div className="summary row">
                    <Photo src={p.images[0]} alt={p.title} />
                    <div>
                      <h3>{p.title}</h3>
                      <p>
                        {p.location} · {p.owner?.name} · {p.views} views · {p.contactClicks}{" "}
                        contacts
                      </p>
                    </div>
                  </div>
                  {p.rooms
                    .filter((r) => !filter || r.status === filter)
                    .map((r) => (
                      <RoomAvailability key={r.key} room={r} management />
                    ))}
                  <div className="row wrap">
                    <Link className="link" to={"/owner/properties/" + p._id + "/edit"}>
                      Manage rooms and maintenance
                    </Link>
                    <Link className="link" to={"/property/" + p._id}>
                      View details
                    </Link>
                  </div>
                </article>
              ))}
            </>
          );
        }}
      </Result>
    </section>
  );
}
