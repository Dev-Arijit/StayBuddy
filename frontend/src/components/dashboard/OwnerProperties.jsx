import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Plus, Trash2 } from "lucide-react";
import { useData, errorText } from "../../services/data";
import API from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { Button, Heading, Result, Empty, Status } from "../ui/Controls";
import Modal from "../ui/Modal";
import RoomAvailability from "../RoomAvailability";
import { Photo } from "../PropertyCard";
export default function OwnerProperties() {
  const rooms = useData("/properties/owner/me"),
    toast = useToast(),
    [params, set] = useSearchParams();
  const [q, change] = useState(""),
    [target, ask] = useState(),
    [busy, loading] = useState(false);
  const status = params.get("status") || "";
  async function update(id, remove) {
    loading(true);
    try {
      if (remove) await API.delete("/properties/" + id);
      else await API.patch("/properties/" + id + "/availability");
      toast.success(remove ? "Property archived" : "Availability updated");
      rooms.retry();
      ask(null);
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      loading(false);
    }
  }
  return (
    <div className="stack">
      <Heading title="My properties">
        <Link className="btn addProperty" to="/owner/properties/add">
          <Plus />
          Add property
        </Link>
      </Heading>
      <div className="split">
        <input
          aria-label="Search properties"
          placeholder="Search properties"
          value={q}
          onChange={(e) => change(e.target.value)}
        />
        <select
          aria-label="Listing status"
          value={status}
          onChange={(e) => set({ status: e.target.value })}
        >
          <option value="">All listings</option>
          <option value="available">Available</option>
          <option value="unavailable">Unavailable</option>
        </select>
      </div>
      <Result resource={rooms}>
        {(list) => {
          const matches = list.filter(
            (p) =>
              (p.title + " " + p.location).toLowerCase().includes(q.toLowerCase()) &&
              (!status || p.available === (status === "available")),
          );
          return matches.length ? (
            matches.map((p) => (
              <article className="panel pad between wrap" key={p._id}>
                <div className="summary row">
                  <Photo src={p.images[0]} alt={p.title} />
                  <div>
                    <h3>{p.title}</h3>
                    <p>
                      {p.location} · {p.owner?.name}
                    </p>
                    <Status value={p.status} />
                  </div>
                </div>
                <div className="row wrap">
                  <button disabled={busy} className="link" onClick={() => update(p._id, false)}>
                    Mark {p.enabled ? "unavailable" : "available"}
                  </button>
                  <Link className="btn outline" to={"/property/" + p._id}>
                    View
                  </Link>
                  <Link className="btn" to={"/owner/properties/" + p._id + "/edit"}>
                    Edit
                  </Link>
                  <button
                    aria-label={"Archive " + p.title}
                    className="icon danger"
                    onClick={() => ask(p)}
                  >
                    <Trash2 />
                  </button>
                </div>
                <details className="managed">
                  <summary>Rooms & occupants · Peak bookings from today</summary>
                  {p.rooms.map((r) => (
                    <RoomAvailability key={r.key} room={r} management />
                  ))}
                </details>
              </article>
            ))
          ) : (
            <Empty title={list.length ? "No matches" : "No properties yet"} />
          );
        }}
      </Result>
      {target && (
        <Modal title={"Archive " + target.title + "?"} onClose={() => !busy && ask(null)}>
          <p>This archives the listing. Existing booking records will remain.</p>
          <div className="between">
            <button disabled={busy} onClick={() => ask(null)}>
              Cancel
            </button>
            <Button busy={busy} className="remove" onClick={() => update(target._id, true)}>
              Archive property
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
