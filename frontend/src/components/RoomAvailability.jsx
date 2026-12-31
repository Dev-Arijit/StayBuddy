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
      <b>{money(amount)}</b> <small>/ {mode === "bed" ? "bed" : "entire room"} / month</small>
    </span>
  );
}
export function AvailabilityStatus({ room }) {
  return <Status value={room.status === "Partially booked" ? "Partially occupied" : room.status} />;
}

export function BedCount({ room, visual = false, compact = false }) {
  const { beds, free, peak } = room;
  return (
    <div className="row wrap bedCount">
      {visual && beds <= 10 && (
        <span className="row" aria-hidden="true">
          {Array.from({ length: beds }, (_, i) => (
            <BedSingle key={i} className={i < peak ? "reserved" : i < peak + free ? "free" : "closed"} />
          ))}
        </span>
      )}
      <small>
        {free} of {quantity(beds, "bed")} available
        {peak > 0 && " · " + (compact ? peak : quantity(peak, "bed")) + " booked"}
      </small>
    </div>
  );
}

export default function RoomAvailability({
  room: r,
  management = false,
  compact = false,
  summary = false,
  anonymous = true,
}) {
  if (!r) return null;
  const name = roomLabel(r.name);
  return (
    <div className={management ? "inventory managedRoom" : "inventory"}>
      <div className="row wrap">
        <Preference value={r.preference} />
        <AvailabilityStatus room={r} />
      </div>
      <strong>
        {name !== occupancy(r.beds) && name + " · "}
        {occupancy(r.beds)}
      </strong>
      <BedCount room={r} visual />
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
      {management && !compact && (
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
                {b.cancellation === "pending" && <Status value="Cancellation requested" />}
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
