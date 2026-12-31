import Avatar from "../Avatar";
import BookingActions, { Cancellation } from "./BookingActions";
import RoomAvailability, { Preference, Price } from "../RoomAvailability";
import { Contact } from "../Community";
import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import API from "../../services/api";
import {
  date,
  money,
  useData,
  errorText,
  optionLabel,
  roomLabel,
  quantity,
} from "../../services/data";
import { useToast } from "../../context/ToastContext";
import { Button, Result, Empty, Crumbs, Heading, Status, Tabs } from "../ui/Controls";
import Modal from "../ui/Modal";
import { PropertyRow, Photo } from "../PropertyCard";
export function Activity({ items, owner, updates, reload }) {
  return items.length ? (
    <div className={reload ? "panel bookingRows withActions" : "panel bookingRows"}>
      <div className="bookingHead">
        <span>Property</span><span>Stay period</span><span>Agreed rent</span>
        <span>Status</span><span>Actions</span>
      </div>
      {items.map((b) => (
        <BookingCard key={b._id} b={b} owner={owner} updates={updates} reload={reload} />
      ))}
    </div>
  ) : (
    <Empty title="No booking activity yet" />
  );
}
export function BookingCard({ b, owner, updates, reload }) {
  const base = owner ? "/owner" : "/student";
  const cancellation = b.cancellation === "pending";
  const review = owner && reload && b.status === "pending";
  const availability = useAvailability(review ? b : null);
  const room = availability.data?.rooms.find((r) => r.key === (b.roomKey || "main"));
  const title = b.property?.title || b.title || "Removed property";
  const details = base + "/bookings/" + b._id;
  return (
    <article className="bookingLine">
      <Link className="row bookingProperty" to={details}>
        <Photo src={b.property?.images?.[0]} width={200} alt="" />
        <div>
          <b>{title}</b>
          <small>{roomLabel(b.roomName) || "Original room"} · {optionLabel(b.mode)}</small>
          <small>{owner ? "Student · " + (b.tenant?.name || "Former student") : "Owner · " + (b.owner?.name || "Unavailable")}</small>
        </div>
      </Link>
      <div className="bookingDates">
        <b><span>{b.checkIn ? date(b.checkIn) : "Unknown"}</span> – <span>{b.completedAt || b.checkOut ? date(b.completedAt || b.checkOut) : "Open end"}</span></b>
        <small>{updates ? "Updated " + date(b.updatedAt) : "Requested " + date(b.createdAt)}</small>
      </div>
      <div className="bookingRent"><small>Agreed rent</small><Price mode={b.mode} amount={b.amount} /></div>
      <div className="bookingStatus">
        <Status value={b.status} />
        {cancellation && <Status value="Cancellation requested" />}
        {!cancellation && b.cancellation && b.cancellation !== "none" && <small>Cancellation {b.cancellation}</small>}
        {review && <small>{room ? quantity(room.free, "bed") + " available for these dates" :
          availability.error || (availability.data ? "Room unavailable" : "Checking availability…")}</small>}
      </div>
      <div className="bookingTools">
        <Link className="link" to={details} aria-label={"Details for " + title}>Details</Link>
        {reload && <>
          {(review || (owner && b.status === "confirmed" && !cancellation)) &&
            <Decisions b={b} availability={availability} reload={reload} />}
          <BookingActions key={b.requests?.at(-1)?._id || b.status} owner={owner} booking={b} reload={reload} />
          {owner && cancellation && <Contact booking={b._id} />}
        </>}
      </div>
      {owner && reload && cancellation && <Cancellation booking={b} owner />}
    </article>
  );
}

export default function Bookings({ owner, updates, confirmed }) {
  const go = useNavigate();
  const resource = useData(owner ? "/bookings/owner" : "/bookings/my"),
    { id } = useParams(),
    [params, set] = useSearchParams();
  const tab = params.get("status");
  const status = confirmed || tab === "active" ? "confirmed" : tab || "all";
  return (
    <Result resource={resource}>
      {(items) => {
        if (id)
          return (
            <Booking owner={owner} b={items.find((b) => b._id === id)} reload={resource.retry} />
          );
        if (updates)
          return (
            <div className="stack">
              <Heading
                title="Booking updates"
                sub="Latest status of each request, by last update."
              />
              <Activity
                items={[...items].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))}
                owner={owner}
                updates
              />
            </div>
          );
        const matches = (k, b) =>
          k === "cancellations" ? b.cancellation === "pending" : k === "all" || b.status === k;
        const shown = items.filter((b) => matches(status, b));
        return (
          <div className="stack">
            <Heading
              title={owner ? "Bookings & requests" : "My bookings"}
              sub="Select a booking to review its timeline and actions."
            />
            <Tabs
              value={status}
              values={[
                "all",
                "pending",
                ...(owner || status === "cancellations" || items.some(b => b.cancellation === "pending") ? ["cancellations"] : []),
                "confirmed",
                "completed",
                "cancelled",
                "rejected",
              ].map((k) => [
                k,
                (k === "cancellations" ? "Cancellation requests" : k) +
                  " (" +
                  items.filter((b) => matches(k, b)).length +
                  ")",
              ])}
              onChange={(status) =>
                confirmed ? go("/owner/bookings?status=" + status) : set({ status })
              }
            />
            {!shown.length ? (
              <div className="historyEmpty stack" role="status">
                <h3>{({ completed: "No completed bookings yet", cancelled: "No cancelled bookings", rejected: "No rejected bookings", cancellations: "No cancellation requests", confirmed: "No confirmed stays", pending: "No pending requests" })[status] || "No bookings yet"}</h3>
                {!owner && (
                  <Link className="link" to="/listings">
                    Find rooms
                  </Link>
                )}
              </div>
            ) : (
              <Activity owner={owner} items={shown} reload={resource.retry} />
            )}
          </div>
        );
      }}
    </Result>
  );
}
function Booking({ owner, b, reload }) {
  const availability = useAvailability(b);
  if (!b)
    return (
      <Empty title="Booking not found">
        <Link to={owner ? "/owner/bookings" : "/student/bookings"}>Back to bookings</Link>
      </Empty>
    );
  const person = owner ? b.tenant : b.owner,
    p = b.property;
  return (
    <div className="narrow stack">
      <Crumbs to={owner ? "/owner/bookings" : "/student/bookings"} label="Bookings">
        Details
      </Crumbs>
      <Heading title="Booking details">
        <Preference value={b.preference} />
        <Status value={b.status} />
      </Heading>
      <div className="panel pad stack">
        {p ? (
          <PropertyRow property={p} to={"/property/" + p._id} />
        ) : (
          <b>Property removed</b>
        )}
        <small>
          Request {b._id} · {date(b.createdAt)}
        </small>
        <b>
          Planned dates · {b.checkIn ? date(b.checkIn) : "Unknown"} – {b.checkOut ? date(b.checkOut) : "Open end"}
        </b>
        {b.completedAt && <p>Checked out {date(b.completedAt)}</p>}
        <p>
          {roomLabel(b.roomName) || "Original room"} · {optionLabel(b.mode)} · Agreed{" "}
          <Price mode={b.mode} amount={b.amount} /> ·{" "}
          {b.reserved ? quantity(b.reserved, "bed") : "All beds"} · Deposit {money(b.deposit || 0)}
        </p>
        {availability.data && (
          <>
            <h3>Current rates and availability for these dates</h3>
            <RoomAvailability
              anonymous={false}
              room={availability.data.rooms.find((r) => r.key === (b.roomKey || "main"))}
            />
          </>
        )}
        {availability.error && (
          <p role="alert">
            {availability.error}{" "}
            <button className="link" onClick={availability.retry}>
              Retry
            </button>
          </p>
        )}
        <Cancellation booking={b} owner={owner} />
        <BookingActions
          key={b._id + (b.requests?.at(-1)?._id || b.status) + b.cancellation}
          booking={b}
          detail
          owner={owner}
          reload={reload}
        />
        <h3>Booking timeline</h3>
        <ol>
          {(b.events?.length ? b.events : [{ status: b.status, at: b.updatedAt }]).map((e) => (
            <li key={e.at}>
              {new Date(e.at).toLocaleString()} · {e.status}
            </li>
          ))}
        </ol>
        {b.reason && (
          <p>
            Cancelled by {b.cancelledBy} · {b.reason}
          </p>
        )}
        <Contact booking={b._id} />
        {b.message && (
          <div>
            <h3>Message to owner</h3>
            <p>{b.message}</p>
          </div>
        )}
        {person && (
          <>
            <hr />
            <h3 className="row"><Avatar person={person} />
              {owner ? "Tenant" : "Owner"} · {person.name}
            </h3>
            <div className="row wrap">
              <a className="link" href={"mailto:" + person.email}>
                {person.email}
              </a>
              {person.phone && (
                <a className="link" href={"tel:" + person.phone}>
                  {person.phone}
                </a>
              )}
            </div>
          </>
        )}
        {owner && <Decisions b={b} availability={availability} reload={reload} />}
      </div>
    </div>
  );
}

function useAvailability(b) {
  return useData(
    b?.property?._id && b.checkIn && b.checkOut && b.checkIn < b.checkOut && b.status !== "completed"
      ? "/properties/" +
          b.property._id +
          "?refresh=1&start=" +
          b.checkIn.slice(0, 10) +
          "&end=" +
          b.checkOut.slice(0, 10)
      : null,
  );
}

function Decisions({ b, availability, reload }) {
  const [reason, explain] = useState("");
  const [action, set] = useState(null),
    [busy, loading] = useState(false),
    toast = useToast();
  async function confirm() {
    loading(true);
    try {
      await API.put("/bookings/" + b._id + "/status", {
        status: action[1],
        confirmCheckout: action[1] === "completed",
        reason,
      });
      toast.success("Booking " + action[1]);
      reload();
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      loading(false);
      set(null);
    }
  }
  const actions =
    b.cancellation !== "pending"
      ? b.status === "pending"
        ? [
            ["Accept request", "confirmed"],
            ["Reject request", "rejected"],
          ]
        : b.status === "confirmed"
          ? Date.parse(b.checkIn) <= Date.now()
            ? [["Confirm checkout", "completed"]]
            : [["Cancel booking", "cancelled"]]
          : []
      : [];
  return (
    <>
        <div className="row wrap">
          {actions.map(([label, status]) => (
            <Button
              key={label}
              disabled={
                status === "confirmed" &&
                (!availability.data ||
                  Date.parse(b.checkIn) <= Date.now() ||
                  (availability.data.rooms.find((r) => r.key === (b.roomKey || "main"))?.free ??
                    0) < (b.reserved || 1))
              }
              variant={["cancelled", "rejected"].includes(status) ? "destructive" : "primary"}
              onClick={() => set([label, status])}
            >
              {label}
            </Button>
          ))}
        </div>
      {action && (
        <Modal title={action[0] + "?"} onClose={() => !busy && set(null)}>
          {action[1] === "cancelled" && (
            <input
              aria-label="Cancellation reason"
              placeholder="Reason (optional)"
              value={reason}
              onChange={(e) => explain(e.target.value)}
            />
          )}
          {action[1] === "completed" ? (
            <p>Confirm that the student has left {b.title || b.property?.title}. This ends the stay, releases its reservation and notifies the student. For a cancellation, review the student’s request instead.</p>
          ) : <p>This will mark the booking as {action[1]} for both parties.</p>}
          <div className="between">
            <button disabled={busy} onClick={() => set(null)}>
              Go back
            </button>
            <Button busy={busy} onClick={confirm}
              variant={["cancelled", "rejected"].includes(action[1]) ? "destructive" : "primary"}>
              {action[0]}
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
