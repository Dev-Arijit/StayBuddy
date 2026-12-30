import { BedSingle } from "lucide-react";
import { Link } from "react-router-dom";
import {
  money,
  date,
  occupancy,
  roomLabel,
  optionLabel,
  preferences,
  quantity,
} from "../services/data";
import { Status } from "./ui/Controls";
import { Contact } from "./Community";
export function Preference({ value }) {
  return <span className="preference">{preferences[value] || "Preference not specified"}</span>;
}
export function Price({ amount, mode }) {
  return (
    <span className="rate">
      <b>{money(amount)}</b> <small>/ {mode === "bed" ? "bed" : "room"} / month</small>
    </span>
  );
}
export default function RoomAvailability({
  room: r,
  management = false,
  summary = false,
  anonymous = true,
}) {
  if (!r) return null;
  const name = roomLabel(r.name);
  return (
    <div className="inventory">
      <div className="row wrap">
        <Preference value={r.preference} />
        <Status value={r.status} />
      </div>
      <strong>
        {name !== occupancy(r.beds) && name + " · "}
        {occupancy(r.beds)}
      </strong>
      <div className="row wrap bedCount">
        {r.beds <= 10 && (
          <span className="row" aria-hidden="true">
            {Array.from({ length: r.beds }, (_, i) => (
              <BedSingle
                key={i}
                className={i < r.peak ? "reserved" : i < r.peak + r.free ? "free" : "closed"}
              />
            ))}
          </span>
        )}
        <small>
          {quantity(r.beds, "bed")} · {r.free} available · {r.peak} booked
        </small>
      </div>
      {r.peak > 0 && !management && anonymous && r.free > 0 && (
        <small>Occupied by another student</small>
      )}
      {!summary &&
        r.options.map((o) => (
          <div key={o.mode} className={o.available ? "" : "rateClosed"}>
            <Price mode={o.mode} amount={o.price} />
            {!o.available && <small> · Unavailable</small>}
          </div>
        ))}
      {management && (
        <>
          <small>
            {Math.round((100 * r.peak) / r.beds)}% peak occupancy ·{" "}
            {quantity(r.exclusiveReserved, "bed")} reserved exclusively ·{" "}
            {quantity(r.tenants, "confirmed stay")} · {quantity(r.pending, "pending request")}
          </small>
          {r.maintenanceFrom && (
            <p>
              Maintenance {r.maintenanceFrom} – {r.maintenanceUntil}
            </p>
          )}
          {r.stays?.map((b) => (
            <div key={b._id} className="stayRecord">
              <div>
                <b>{b.student || "Former student"}</b> <Status value={b.status} />
                {b.cancellation === "pending" && " · Cancellation requested"}
                <p>
                  Requested {date(b.createdAt)} · Stay {date(b.checkIn)} – {date(b.checkOut)}
                </p>
                <small>{optionLabel(b.mode)} · Agreed </small>
                <Price mode={b.mode} amount={b.amount} />
              </div>
              <div className="row wrap">
                <Link className="link" to={"/owner/bookings/" + b._id}>
                  {b.status === "pending" ? "Review request" : "View booking details"}
                </Link>
                <Contact booking={b._id} />
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
