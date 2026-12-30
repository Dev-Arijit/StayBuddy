import Modal from "../components/ui/Modal";
import RoomAvailability from "../components/RoomAvailability";
import { preferences, roomLabel } from "../services/data";
import { createElement } from "react";
import { useState, useRef, useLayoutEffect } from "react";
import { useSearchParams, useLocation, useNavigationType } from "react-router-dom";
import { X, LayoutGrid, List, Search, Sparkles, SlidersHorizontal } from "lucide-react";
import PropertyCard from "../components/PropertyCard";
import FilterSidebar from "../components/FilterSidebar";
import { Result, Empty, Pagination, Button } from "../components/ui/Controls";
import { useData, errorText } from "../services/data";
import { useToast } from "../context/ToastContext";
import API from "../services/api";
export default function Listings() {
  const [query, set] = useSearchParams(),
    [open, toggle] = useState(false),
    [busy, loading] = useState(false),
    toast = useToast();
  const [compare, select] = useState([]),
    [show, display] = useState(false);
  const searchInput = useRef(null);
  const params = new URLSearchParams(query);
  const list = query.get("view") === "list";
  const sort = query.get("sort") || "new";
  const filter = new URLSearchParams();
  for (const key of [
    "preference",
    "mode",
    "beds",
    "start",
    "end",
    "type",
    "minPrice",
    "maxPrice",
    "capacity",

    "amenities",
  ])
    if (query.get(key)) filter.set(key, query.get(key));
  if (query.get("q")) filter.set("location", query.get("q"));
  const rooms = useData("/properties?" + filter.toString());
  const location = useLocation(),
    nav = useNavigationType();
  const ready = !!rooms.data;
  useLayoutEffect(() => {
    if (!ready) return;
    const key = "explore:" + location.key;
    const previous = nav === "POP" ? location.key : location.state?.listKey;
    if (previous)
      window.scrollTo({
        top: Number(sessionStorage.getItem("explore:" + previous)),
        behavior: "instant",
      });
    return () => sessionStorage.setItem(key, String(window.scrollY));
  }, [ready, location.key, location.state, nav]);
  const labels = {
    preference: "Accommodation",
    location: "Search",
    type: "Type",
    minPrice: "From ₹",
    maxPrice: "Up to ₹",
    mode: "Booking",
    beds: "Free beds",
    capacity: "Room",
    start: "Move in",
    end: "Move out",
    amenities: "Amenities",
  };
  const sidebar = <FilterSidebar {...{ query, change, clear }} />;
  function change(key, value) {
    if (!["view", "page", "sort"].includes(key)) select([]);
    if (key !== "page" && key !== "view") params.delete("page");
    if (value) params.set(key, value);
    else params.delete(key);
    set(params, { replace: key.endsWith("Price") });
    if (key === "page") window.scrollTo(0, 0);
  }
  async function search(e) {
    e.preventDefault();
    const q = e.currentTarget.elements.q.value.trim();
    if (e.nativeEvent.submitter?.name !== "ai") return change("q", q);
    if (!q) return toast.error("Describe the room you want first.");
    loading(true);
    try {
      const { data } = await API.post("/ai/search", { query: q });
      const p = new URLSearchParams();
      for (const [k, v] of Object.entries(data.data.filters))
        if (v !== null && v !== undefined && String(v)) p.set(k === "location" ? "q" : k, v);
      set(p);
      toggle(window.matchMedia("(max-width:1023px)").matches);
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      loading(false);
    }
  }
  function clear() {
    select([]);
    searchInput.current.value = "";
    set({});
  }
  return (
    <div className="containerX page stack">
      <h1>Explore properties</h1>
      {!query.has("start") && !query.has("end") && (
        <small>
          Showing peak bookings from today. Choose dates to see availability for a specific stay.
        </small>
      )}
      <form className="row search" key={query.get("q") || ""} onSubmit={search}>
        <input
          ref={searchInput}
          aria-label="Location or search description"
          name="q"
          defaultValue={query.get("q") || ""}
          placeholder="Search by city, area or property name"
        />
        <Button disabled={busy} aria-label="Search">
          <Search />
        </Button>
        <Button name="ai" busy={busy} className="outline">
          <Sparkles />
          AI search
        </Button>
      </form>

      {filter.size > 0 && (
        <div className="row wrap">
          {[...filter].map(([k, v]) => (
            <button
              className="chip row removable"
              onClick={() => change(k === "location" ? "q" : k, "")}
              key={k}
            >
              {labels[k]}{" "}
              {k === "preference"
                ? preferences[v]
                : k === "mode"
                  ? v === "bed"
                    ? "One bed"
                    : "Entire room"
                  : k === "capacity"
                    ? roomLabel(v)
                    : v}
              <X size={14} />
            </button>
          ))}
          <button className="link" onClick={clear}>
            Reset filters
          </button>
        </div>
      )}
      <button className="compact btn outline" aria-haspopup="dialog" onClick={() => toggle(true)}>
        <SlidersHorizontal /> Filters
      </button>
      {open && (
        <Modal drawer title="Filter properties" onClose={() => toggle(false)}>
          {sidebar}
          <Button onClick={() => toggle(false)}>
            Show results{rooms.data && " (" + rooms.data.length + ")"}
          </Button>
        </Modal>
      )}
      <div className="explore">
        {sidebar}
        <Result
          resource={rooms}
          recovery={
            filter.size > 0 && (
              <button className="link" onClick={clear}>
                Reset filters
              </button>
            )
          }
        >
          {(items) => {
            const sorted = [...items].sort((a, b) =>
              sort === "low"
                ? a.price - b.price
                : sort === "high"
                  ? b.price - a.price
                  : sort === "rating"
                    ? b.avgRating - a.avgRating
                    : 0,
            );
            const count = Math.ceil(items.length / 9),
              page = Math.min(count || 1, Math.max(1, parseInt(query.get("page")) || 1));
            const chosen = items.filter((p) => compare.includes(p._id));
            return (
              <div className="stack">
                {chosen.length > 0 && (
                  <div className="between wrap">
                    <Button disabled={chosen.length < 2} onClick={() => display(true)}>
                      Compare {chosen.length} of 3
                    </Button>
                    <button onClick={() => select([])}>Reset comparison</button>
                  </div>
                )}
                {show && (
                  <Modal title="Compare properties" wide onClose={() => display(false)}>
                    <div className="cards">
                      {chosen.map((p) => (
                        <article className="panel pad stack" key={p._id}>
                          <h3>{p.title}</h3>
                          <p>{p.location}</p>
                          <small>Owner {p.owner?.name}</small>
                          <RoomAvailability room={p.offer.room} />
                          <p>
                            {[...new Set([...p.amenities, ...p.offer.room.amenities])].join(" · ")}
                          </p>
                        </article>
                      ))}
                    </div>
                  </Modal>
                )}
                <div className="between wrap">
                  <b aria-live="polite">
                    {items.length} {items.length === 1 ? "property" : "properties"} found
                  </b>
                  <div className="row">
                    <select
                      aria-label="Sort results"
                      value={sort}
                      onChange={(e) => change("sort", e.target.value)}
                    >
                      <option value="new">Newest first</option>
                      <option value="low">Lowest rent</option>
                      <option value="high">Highest rent</option>
                      <option value="rating">Top rated</option>
                    </select>
                    {[
                      [false, LayoutGrid],
                      [true, List],
                    ].map(([v, Icon]) => (
                      <button
                        key={String(v)}
                        className="icon"
                        aria-label={v ? "List view" : "Grid view"}
                        aria-pressed={v === list}
                        onClick={() => change("view", v ? "list" : "")}
                      >
                        {createElement(Icon)}
                      </button>
                    ))}
                  </div>
                </div>
                {items.length ? (
                  <div className={list ? "list stack" : "cards"}>
                    {sorted.slice((page - 1) * 9, page * 9).map((p) => (
                      <div className="compareItem" key={p._id}>
                        <PropertyCard property={p} />
                        <label className="row">
                          <input
                            type="checkbox"
                            disabled={compare.length >= 3 && !compare.includes(p._id)}
                            checked={compare.includes(p._id)}
                            onChange={(e) =>
                              select(
                                e.target.checked
                                  ? [...compare, p._id]
                                  : compare.filter((id) => id !== p._id),
                              )
                            }
                          />
                          Compare
                        </label>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Empty title="No matching properties">
                    <p>Try a nearby area, different dates or a higher monthly budget.</p>
                    <Button onClick={clear}>Clear filters</Button>
                  </Empty>
                )}
                <Pagination page={page} count={count} onChange={(n) => change("page", n)} />
              </div>
            );
          }}
        </Result>
      </div>
    </div>
  );
}
