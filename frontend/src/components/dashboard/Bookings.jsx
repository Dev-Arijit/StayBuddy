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
import { Photo } from "../PropertyCard";
import Table from "../ui/Table";
export function Activity({ items, owner, updates, reload }) {
  const base = owner ? "/owner" : "/student";
  return items.length ? (
    <div className="panel rows">
      {items.map((b) => (
        <div className="stack" key={b._id}>
          <Link className="between wrap" to={base + "/bookings/" + b._id}>
            <div>
              <b>{b.property?.title || b.title || "Removed property"}</b>
              <p>
                {owner && (b.tenant?.name || "Former tenant") + " · "}
                {updates ? date(b.updatedAt) : date(b.checkIn) + " – " + date(b.checkOut)}
              </p>
            </div>
            <small>
              {roomLabel(b.roomName) || "Original room"} · {optionLabel(b.mode)} · Agreed{" "}
              <Price mode={b.mode} amount={b.amount} />
            </small>
            <Preference value={b.preference} />
            <Status value={b.status} />
            {b.cancellation === "pending" && <Status value="Cancellation requested" />}
            <span className="link">
              {owner && b.status === "pending"
                ? "Review request"
                : b.status === "pending"
                  ? "Track request"
                  : "View details"}
            </span>
          </Link>
          {reload && (
            <BookingActions key={b.requests?.at(-1)?._id || b.status} booking={b} reload={reload} />
          )}
        </div>
      ))}
    </div>
  ) : (
    <Empty title="No booking activity yet" />
  );
}
export default function Bookings({ owner, updates, confirmed }) {
  const go = useNavigate();
  const resource = useData(owner ? "/bookings/owner" : "/bookings/my"),
    { id } = useParams(),
    [params, set] = useSearchParams();
  const status = confirmed ? "confirmed" : params.get("status") || "all";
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
        const accepted = items.filter((b) => ["confirmed", "completed"].includes(b.status));
        return (
          <div className="stack">
            <Heading
              title={owner ? "Bookings & requests" : "My bookings"}
              sub="Select a booking to review its timeline and actions."
            />
            {!owner && (
              <p>
                {accepted.reduce(
                  (s, b) => s + (new Date(b.checkOut) - new Date(b.checkIn)) / 86400000,
                  0,
                )}{" "}
                nights booked · {money(accepted.reduce((s, b) => s + b.amount, 0))} in confirmed and
                completed bookings
              </p>
            )}
            <Tabs
              value={status}
              values={[
                "all",
                "pending",
                ...(owner ? ["cancellations"] : []),
                "confirmed",
                "rejected",
                "completed",
                "cancelled",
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
              <Empty title="No bookings in this section">
                {!owner && (
                  <Link className="link" to="/listings">
                    Find rooms
                  </Link>
                )}
              </Empty>
            ) : owner && status === "cancellations" ? (
              shown.map((b) => (
                <article key={b._id} className="stack panel pad">
                  <h3>
                    {b.tenant?.name} · {b.property?.title || b.title}
                  </h3>
                  <p>
                    {roomLabel(b.roomName)} · {optionLabel(b.mode)} · {date(b.checkIn)} –{" "}
                    {date(b.checkOut)}
                  </p>
                  <Price amount={b.amount} mode={b.mode} />
                  <Preference value={b.preference} />
                  <Status value={b.status} />
                  <Cancellation booking={b} owner />
                  <BookingActions
                    key={b.requests.at(-1)._id}
                    booking={b}
                    owner
                    reload={resource.retry}
                  />
                  <div className="row wrap">
                    <Contact booking={b._id} />
                    <Link className="link" to={"/owner/bookings/" + b._id}>
                      View booking details
                    </Link>
                  </div>
                </article>
              ))
            ) : owner ? (
              <Table headers={["Student", "Property", "Requested", "Status", "Details"]}>
                {shown.map((b) => (
                  <tr key={b._id}>
                    <td>{b.tenant?.name}</td>
                    <td>
                      {b.property?.title || b.title || "Removed property"}{" "}
                      <Preference value={b.preference} />
                    </td>
                    <td>
                      {date(b.createdAt)}
                      <p>
                        {roomLabel(b.roomName)} · {optionLabel(b.mode)} · Agreed{" "}
                        <Price mode={b.mode} amount={b.amount} />
                      </p>
                    </td>
                    <td>
                      <Status value={b.status} />
                      {b.cancellation === "pending" && <p>Cancellation requested</p>}
                    </td>
                    <td>
                      <Link className="link" to={"/owner/bookings/" + b._id}>
                        View request
                      </Link>
                    </td>
                  </tr>
                ))}
              </Table>
            ) : (
              <Activity items={shown} reload={resource.retry} />
            )}
          </div>
        );
      }}
    </Result>
  );
}
function Booking({ owner, b, reload }) {
  const [reason, explain] = useState("");
  const availability = useData(
    b?.property?._id
      ? "/properties/" +
          b.property._id +
          "?refresh=1&start=" +
          b.checkIn.slice(0, 10) +
          "&end=" +
          b.checkOut.slice(0, 10)
      : null,
  );
  const [action, set] = useState(null),
    [busy, loading] = useState(false),
    toast = useToast();
  if (!b)
    return (
      <Empty title="Booking not found">
        <Link to={owner ? "/owner/bookings" : "/student/bookings"}>Back to bookings</Link>
      </Empty>
    );
  const person = owner ? b.tenant : b.owner,
    p = b.property;
  async function confirm() {
    loading(true);
    try {
      await API.put("/bookings/" + b._id + (owner ? "/status" : "/cancel"), {
        status: action[1],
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
    owner && b.cancellation !== "pending"
      ? b.status === "pending"
        ? [
            ["Accept request", "confirmed"],
            ["Reject request", "rejected"],
          ]
        : b.status === "confirmed"
          ? Date.parse(b.checkOut) <= Date.now()
            ? [["Mark completed", "completed"]]
            : [["Cancel booking", "cancelled"]]
          : []
      : [];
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
          <Link className="row summary" to={"/property/" + p._id}>
            <Photo src={p.images[0]} alt={p.title} />
            <div>
              <h3>{p.title}</h3>
              <p>{p.location}</p>
            </div>
          </Link>
        ) : (
          <b>Property removed</b>
        )}
        <small>
          Request {b._id} · {date(b.createdAt)}
        </small>
        <b>
          {date(b.checkIn)} – {date(b.checkOut)}
        </b>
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
            <h3>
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
              className={status === "cancelled" ? "remove" : ""}
              onClick={() => set([label, status])}
            >
              {label}
            </Button>
          ))}
        </div>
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
          <p>This will mark the booking as {action[1]} for both parties.</p>
          <div className="between">
            <button disabled={busy} onClick={() => set(null)}>
              Go back
            </button>
            <Button busy={busy} onClick={confirm}>
              {action[0]}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
