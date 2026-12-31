import Modal from "../components/ui/Modal";
import RoomAvailability from "../components/RoomAvailability";
import { preferences, roomLabel, money, date } from "../services/data";
import { createElement, useSyncExternalStore, useState, useLayoutEffect } from "react";
import { useSearchParams, useLocation, useNavigationType } from "react-router-dom";
import { X, LayoutGrid, List, Search, Sparkles, SlidersHorizontal } from "lucide-react";
import PropertyCard from "../components/PropertyCard";
import FilterSidebar from "../components/FilterSidebar";
import { Choice, Result, Empty, Pagination, Button } from "../components/ui/Controls";
import { useData, errorText } from "../services/data";
import { useToast } from "../context/ToastContext";
import API from "../services/api";
const pageSize = 12;
const sorting = {
  photos: (a, b) => Number(!!b.images?.length) - Number(!!a.images?.length),
  low: (a, b) => a.offer.price - b.offer.price,
  high: (a, b) => b.offer.price - a.offer.price,
  rating: (a, b) => (b.avgRating || 0) - (a.avgRating || 0),
};

const phones = window.matchMedia("(max-width: 767px)");
function subscribe(resize) {
  phones.addEventListener("change", resize);
  return () => phones.removeEventListener("change", resize);
}

const filterKeys = ["preference", "mode", "beds", "start", "end", "type", "minPrice", "maxPrice", "capacity", "amenities"];
function resetFilters(query) {
  const next = new URLSearchParams(query);
  for (const key of [...filterKeys, "page"]) next.delete(key);
  return next;
}

function chipLabel(key, value) {
  switch (key) {
    case "mode": return value === "bed" ? "Individual bed" : "Entire room";
    case "preference": return preferences[value] || value;
    case "minPrice": return "From " + money(value);
    case "maxPrice": return "Up to " + money(value);
    case "capacity": return roomLabel(value);
    case "beds": return value + "+ free beds";
    case "start": return "Move in · " + date(value);
    case "end": return "Move out · " + date(value);
    default: return value;
  }
}

function FilterDrawer({ query, apply, close, items }) {
  const [draft, setDraft] = useState(() => new URLSearchParams(query));
  function change(key, value) {
    if (key === "minPrice" || key === "maxPrice") {
      setCeiling(previous => Math.max(previous, Math.ceil(Number(value) / 1000) * 1000));
    }
    const next = new URLSearchParams(draft);
    if (value) next.set(key, value);
    else next.delete(key);
    setDraft(next);
  }
  const [baseCeiling] = useState(() => {
    const prices = items.flatMap(p => p.rooms.flatMap(r => r.options.map(o => o.price)));
    return Math.ceil(Math.max(10000, ...prices) / 1000) * 1000;
  });
  // A typed price can expand the scale. Moving a thumb must not rescale it mid-drag.
  const [ceiling, setCeiling] = useState(() => Math.max(baseCeiling,
    ...["minPrice", "maxPrice"].map(key => Math.ceil((Number(query.get(key)) || 0) / 1000) * 1000)));
  function clearDraft() {
    setDraft(resetFilters(query));
    setCeiling(baseCeiling);
  }
  const error = draft.get("maxPrice") && Number(draft.get("minPrice")) > Number(draft.get("maxPrice"))
    ? "Minimum rent cannot exceed maximum rent."
    : draft.get("end") && draft.get("end") <= (draft.get("start") || new Date().toISOString().slice(0,10))
      ? "Move-out must be later than move-in (today by default)." : "";
  return <Modal drawer title="Filters" onClose={close}>
    <form className="filterForm" onSubmit={e => {
      e.preventDefault();
      if (!error) apply(draft);
    }}>
      <FilterSidebar query={draft} change={change} ceiling={ceiling} />
      <div className="filterFooter">
        {error && <small role="alert">{error}</small>}
        <div className="row filterActions">
          <Button type="button" variant="secondary" onClick={clearDraft}>Clear all</Button>
          <Button disabled={!!error}>Apply filters</Button>
        </div>
      </div>
    </form>
  </Modal>;
}

export default function Listings() {
  const [query, set] = useSearchParams(),
    [open, toggle] = useState(false),
    [busy, loading] = useState(false),
    toast = useToast();
  const [compare, select] = useState([]),
    [show, display] = useState(false);
  const params = new URLSearchParams(query);
  const phone = useSyncExternalStore(subscribe, () => phones.matches);
  const viewKey = phone ? "stay:phone-view" : "stay:desktop-view";
  const view = query.get("view") || localStorage.getItem(viewKey);
  const list = view ? view === "list" : phone;
  const sort = query.get("sort") || "photos";
  const filter = new URLSearchParams();
  for (const key of filterKeys)
    if (query.get(key)) filter.set(key, query.get(key));
  const chips = [...filter].flatMap(([key, value]) =>
    key === "amenities" ? value.split(",").map(v => [key, v]) : [[key, value]]);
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
  function change(key, value) {
    if (key === "view") localStorage.setItem(viewKey, value);
    if (!["view", "page", "sort"].includes(key)) select([]);
    if (key !== "page" && key !== "view") params.delete("page");
    if (value) params.set(key, value);
    else params.delete(key);
    set(params);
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
      select([]);
      for (const key of ["sort", "view"]) if (query.has(key)) p.set(key, query.get(key));
      set(p);
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      loading(false);
    }
  }
  function clear() {
    select([]);
    set(resetFilters(query));
  }
  const filterButton = (
    <Button variant="secondary" className={"filterToggle" + (chips.length ? " selected" : "")}
      aria-haspopup="dialog" aria-expanded={open} onClick={() => toggle(true)}>
      <SlidersHorizontal /> Filters{chips.length > 0 && " (" + chips.length + ")"}
    </Button>
  );
  return (
    <div className="containerX discovery">
      <div className="discoveryHead">
        <h1>Explore properties</h1>
        <form className="row search" key={query.get("q") || ""} onSubmit={search}>
          <input
            aria-label="Location or search description"
            name="q"
            defaultValue={query.get("q") || ""}
            placeholder={phone ? "City, area or property" : "Search by city, area or property name"}
          />
          <Button disabled={busy} aria-label="Search">
            <Search />
          </Button>
          <Button aria-label="AI search" name="ai" busy={busy} variant="secondary">
            <Sparkles />
            AI search
          </Button>
        </form>
      </div>

      {chips.length > 0 && (
        <div className="row wrap applied">
          {chips.map(([k, v]) => (
            <button className="row removable" key={k + v}
              aria-label={"Remove " + chipLabel(k, v)}
              onClick={() => change(k, k === "amenities" ? query.get(k).split(",").filter(item => item !== v).join(",") : "")}>
              {chipLabel(k, v)} <X size={14} />
            </button>
          ))}
          {chips.length > 1 && <button className="link" onClick={clear}>Clear all</button>}
        </div>
      )}
      {!ready && filterButton}
      {open && <FilterDrawer query={query} items={rooms.data || []} close={() => toggle(false)} apply={draft => {
        draft.delete("page");
        select([]);
        toggle(false);
        set(draft);
      }} />}
      <div className="explore">
        <Result
          resource={rooms}
          recovery={
            chips.length > 0 && (
              <button className="link" onClick={clear}>
                Reset filters
              </button>
            )
          }
        >
          {(items) => {
            const sorted = Object.hasOwn(sorting, sort) ? [...items].sort(sorting[sort]) : items;
            const count = Math.ceil(items.length / pageSize),
              page = Math.min(count || 1, Math.max(1, parseInt(query.get("page")) || 1));
            const chosen = items.filter((p) => compare.includes(p._id));
            return (
              <section className="stack results" aria-label="Search results">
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
                    {chosen.length < compare.length && (
                      <p role="status">
                        Some stays no longer match your search. Close this window to choose another property.
                      </p>
                    )}
                    <div className="comparison">
                      {chosen.map((p) => (
                        <article className="stack" key={p._id}>
                          <h3>{p.title}</h3>
                          <p>{p.location}</p>
                          <small>Owner {p.owner?.name}</small>
                          <RoomAvailability room={p.offer.room} />
                          <p>
                            {[...new Set([...p.amenities, ...(p.offer.room.amenities || [])])].join(" · ")}
                          </p>
                        </article>
                      ))}
                    </div>
                  </Modal>
                )}
                <div className="between wrap resultBar">
                  <div>
                    <h2 aria-live="polite">
                      {items.length} {items.length === 1 ? "property" : "properties"} found
                    </h2>
                    {!query.has("start") && !query.has("end") && (
                      <small>{phone ? "Peak occupancy from today. Filter by date for exact availability." : "Peak bookings from today. Choose dates for exact availability."}</small>
                    )}
                  </div>
                  <div className="row resultTools">
                    {filterButton}
                    <select
                      aria-label="Sort results"
                      value={sort}
                      onChange={(e) => change("sort", e.target.value)}
                    >
                      <option value="photos">Photos first</option>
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
                        onClick={() => change("view", v ? "list" : "grid")}
                      >
                        {createElement(Icon)}
                      </button>
                    ))}
                  </div>
                </div>
                {items.length ? (
                  <div className={list ? "list stack" : "propertyGrid"}>
                    {sorted.slice((page - 1) * pageSize, page * pageSize).map((p, index) => (
                      <PropertyCard key={p._id} property={p} compact={phone && list} priority={index === 0}>
                        <Choice className="row compareChoice" aria-label={"Compare " + p.title}
                          disabled={chosen.length >= 3 && !compare.includes(p._id)}
                          checked={compare.includes(p._id)}
                          onChange={(e) =>
                            select(
                              e.target.checked
                                ? [...chosen.map((item) => item._id), p._id]
                                : compare.filter((id) => id !== p._id),
                            )
                          }
                        >
                          Compare
                        </Choice>
                      </PropertyCard>
                    ))}
                  </div>
                ) : (
                  <Empty title="No matching properties">
                    <p>Try a nearby area, different dates or a higher monthly budget.</p>
                    {chips.length ? <Button onClick={clear}>Clear filters</Button> :
                      <Button onClick={() => change("q", "")}>Clear search</Button>}
                  </Empty>
                )}
                <Pagination page={page} count={count} onChange={(n) => change("page", n)} />
              </section>
            );
          }}
        </Result>
      </div>
    </div>
  );
}
