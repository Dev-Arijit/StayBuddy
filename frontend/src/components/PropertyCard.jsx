import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Heart, Star, MapPin, ImageOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useData, errorText } from "../services/data";
import API from "../services/api";
import RoomAvailability from "./RoomAvailability";
export function Photo({ src, alt, width = 640, lazy = true }) {
  const [broken, set] = useState();
  const url = src?.replace(
    /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(v\d+\/)/,
    "$1f_auto,q_auto,c_limit,w_" + width + "/$2",
  );
  return url && broken !== src ? (
    <img src={url} alt={alt} loading={lazy ? "lazy" : "eager"} onError={() => set(src)} />
  ) : (
    <span className="missing">
      <ImageOff />
      Photo unavailable
    </span>
  );
}
export function Save({ property: p, full, onRemove }) {
  const { user, updateUser } = useAuth(),
    toast = useToast(),
    go = useNavigate(),
    loc = useLocation();
  const [busy, set] = useState(false);
  const dashboard = useData(user?.role === "student" && !user.wishlist ? "/users/dashboard" : null);
  const saved = (user?.wishlist || dashboard.data?.wishlist || []).some(
    (i) => (i._id || i) === p._id,
  );
  if (user?.role === "owner" || (p.archived && !saved)) return null;
  async function toggle() {
    if (!user) return go("/login", { state: { from: loc.pathname + loc.search } });
    set(true);
    try {
      const { data } = await API.put("/users/wishlist/" + p._id, { saved: !saved });
      updateUser({ wishlist: data.data });
      toast.success(data.added ? "Property saved" : "Removed from saved");
      if (!data.added) onRemove?.(p._id);
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      set(false);
    }
  }
  const label = saved ? "Remove from saved" : "Save property";
  return (
    <button
      disabled={busy}
      className={full ? "btn outline" : "save icon"}
      aria-pressed={saved}
      aria-label={label}
      onClick={toggle}
    >
      <Heart fill={saved ? "currentColor" : "none"} />
      {full && label}
    </button>
  );
}
export default function PropertyCard({ property: p, onRemove }) {
  const location = useLocation();
  const from = ["/listings", "/properties"].includes(location.pathname)
    ? location.pathname + location.search
    : null;
  const room = p.offer?.room || p.rooms?.[0];
  const mode = p.offer?.mode || (room?.mode === "exclusive" ? "exclusive" : "bed");
  const params = new URLSearchParams(from ? location.search : "");
  if (location.pathname.startsWith("/property/")) {
    const current = new URLSearchParams(location.search);
    for (const k of ["start", "end"]) if (current.get(k)) params.set(k, current.get(k));
  }
  params.set("mode", mode);
  if (room) params.set("room", room.key);
  return (
    <article className="property panel">
      <Link state={{ from, listKey: location.key }} to={"/property/" + p._id + "?" + params}>
        <div className="photo">
          <Photo src={p.images?.[0]} alt={p.title} />
        </div>
        <div className="cardBody stack">
          <div className="between">
            <h3>{p.title}</h3>
            {p.avgRating > 0 && (
              <span className="row rating">
                <Star />
                {p.avgRating}
              </span>
            )}
          </div>
          <p className="row">
            <MapPin />
            {p.location}
          </p>
          <small>
            {p.type} · Owner {p.owner?.name || "Unavailable"}
          </small>
          <RoomAvailability room={room} />
          <span className="link">View details →</span>
        </div>
      </Link>
      <Save property={p} onRemove={onRemove} />
    </article>
  );
}
