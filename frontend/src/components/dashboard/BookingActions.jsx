import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Trash2 } from "lucide-react";
import API from "../../services/api";
import { date, errorText } from "../../services/data";
import { useToast } from "../../context/ToastContext";
import Modal from "../ui/Modal";
import { Button, Field } from "../ui/Controls";
export function Cancellation({ booking: b, owner }) {
  const request = b.requests?.at(-1);
  if (!request) return null;
  return (
    <div className="stayRecord">
      <b>
        {b.cancellation === "pending"
          ? "Cancellation requested · Pending approval"
          : "Cancellation " + b.cancellation}
      </b>
      <p>
        {date(request.requestedAt)} · {request.reason || "No reason provided"}
      </p>
      {request.response && <p>Owner response · {request.response}</p>}
      {b.status === "confirmed" && <p>Your reservation remains confirmed.</p>}
      {!owner && b.status === "confirmed" && (
        <Link className="link" to={"/contact?booking=" + b._id}>
          Contact support about this booking
        </Link>
      )}
    </div>
  );
}
const labels = {
  request: "Request cancellation",
  withdraw: "Withdraw cancellation request",
  approve: "Approve cancellation",
  reject: "Reject cancellation",
  withdrawBooking: "Withdraw request",
  remove: "Remove from history",
};
const help = {
  request: "Your booking stays confirmed until the owner approves cancellation.",
  withdraw: "Your booking will stay confirmed.",
  approve: "The reservation will be released and the student will be notified.",
  reject: "The reservation will stay confirmed and the student will be notified.",
  withdrawBooking: "The owner will be notified. This pending request holds no beds.",
  remove: "This removes the booking from your history only. The property owner’s records will not be affected.",
};
export default function BookingActions({ booking: b, owner = false, detail = false, reload }) {
  const [action, choose] = useState(""),
    [reason, explain] = useState(""),
    [busy, set] = useState(false),
    [error, fail] = useState("");
  const toast = useToast(),
    go = useNavigate();
  const pending = b.cancellation === "pending",
    confirmed = b.status === "confirmed";
  const choices = owner
    ? pending
      ? ["approve", "reject"]
      : []
    : b.status === "pending"
      ? ["withdrawBooking"]
      : confirmed
        ? pending
          ? ["withdraw"]
          : Date.parse(b.checkOut) > Date.now()
            ? ["request"]
            : []
        : !pending && ["cancelled", "completed", "rejected"].includes(b.status)
          ? ["remove"]
          : [];
  const requestId = b.requests?.at(-1)?._id;
  async function submit(e) {
    e.preventDefault();
    set(true);
    fail("");
    try {
      if (action === "remove") await API.delete("/bookings/" + b._id + "/history");
      else await API.put("/bookings/" + b._id + "/cancel", { action, requestId, reason });
      toast.success(
        action === "remove"
          ? "Removed from history"
          : action === "request"
            ? "Cancellation requested"
            : action === "approve"
              ? "Cancellation approved"
              : action === "reject"
                ? "Cancellation rejected"
                : "Request withdrawn",
      );
      choose("");
      explain("");
      if (detail && action === "remove") go("/student/bookings", { replace: true });
      else reload();
    } catch (err) {
      fail(errorText(err));
    } finally {
      set(false);
    }
  }
  return (
    <div className="row wrap">
      {choices.map((k) => (
        <Button
          key={k}
          className={k === "remove" ? "historyRemove" : ""}
          variant="secondary"
          onClick={() => {
            choose(k);
            fail("");
            explain("");
          }}
        >
          {k === "remove" && <Trash2 />}
          {labels[k]}
        </Button>
      ))}
      {action && (
        <Modal title={action === "remove" ? "Remove this booking?" : labels[action] + "?"} onClose={() => !busy && choose("")}>
          <form className="stack" onSubmit={submit}>
            <b>
              {b.property?.title || b.title} · {b.roomName || "Original room"}
            </b>
            <p>{help[action]}</p>
            {["request", "reject", "withdrawBooking"].includes(action) && (
              <Field
                label={
                  action === "reject"
                    ? "Rejection reason (optional)"
                    : "Cancellation reason (optional)"
                }
              >
                <textarea
                  maxLength={500}
                  value={reason}
                  onChange={(e) => explain(e.target.value)}
                />
              </Field>
            )}
            {error && <p role="alert">{error}</p>}
            <div className="between wrap">
              <button type="button" disabled={busy} onClick={() => choose("")}>
                {action === "remove" ? "Keep booking" : "Go back"}
              </button>
              <Button busy={busy} variant={["remove", "approve", "withdrawBooking"].includes(action) ? "destructive" : "primary"}>
                {action === "remove" ? "Remove booking" : labels[action]}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
