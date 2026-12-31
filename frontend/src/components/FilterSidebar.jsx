import { BedSingle, Building2, House, Hotel, DoorOpen } from "lucide-react";
import { amenities, capacity, money, preferences, types } from "../services/data";
import { Field } from "./ui/Controls";

const icons = { Room: DoorOpen, PG: House, Hostel: Hotel, Apartment: Building2, Studio: BedSingle };

function Options({ title, name, values, query, change }) {
  const current = query.get(name) || "";
  return (
    <fieldset>
      <legend>{title}</legend>
      <div className="filterOptions">
        {values.map(([value, label]) => {
          const Icon = name === "type" && icons[value];
          return (
            <label key={value}>
              <input type="radio" name={name} value={value} checked={current === value}
                onChange={() => change(name, value)} />
              {Icon && <Icon aria-hidden="true" />}{label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export default function FilterSidebar({ query, change, ceiling: max }) {
  const selected = query.get("amenities")?.split(",") || [];
  const low = Math.max(0, Number(query.get("minPrice")) || 0);
  const limited = !!query.get("maxPrice");
  const high = Math.max(0, Number(query.get("maxPrice")) || 0);
  const upper = limited ? high : max;
  const lower = Math.min(low, upper);
  const bind = name => ({
    name, value: query.get(name) || "", onChange: e => change(name, e.target.value),
  });
  function options(title, name, values) {
    return <Options {...{ title, name, values, query, change }} />;
  }
  return (
    <div className="filters">
      <fieldset>
        <legend>Monthly rent</legend>
        <small>Per bed or entire room, depending on the booking option.</small>
        <output className="rentSummary">
          {low > upper ? "Check rent range" : <>{money(low)} – {limited ? money(upper) : "No limit"} <span>/ month</span></>}
        </output>
        <div className="rentScale">
          <div className="rentTrack" style={{ "--lo": lower / max * 100 + "%", "--hi": upper / max * 100 + "%" }}>
            {["minPrice", "maxPrice"].map((key, i) => (
              <input key={key} type="range" aria-label={i ? "Maximum monthly rent" : "Minimum monthly rent"}
                min="0" max={max} style={!i && lower === max ? { zIndex: 2 } : undefined}
                value={i ? upper : lower}
                aria-valuetext={i && !limited ? "No limit" : money(i ? upper : lower)}
                onChange={e => {
                  const n = Number(e.target.value);
                  change(key, i ? String(Math.max(low, n)) : n ? String(Math.min(upper, n)) : "");
                }} />
            ))}
          </div>
          <div className="rentMarkers" aria-hidden="true">
            {[0, 1, 2, 3, 4].map(i => (
              <span key={i} style={{ left: i * 25 + "%" }}>{i ? "₹" + (max * i / 4000) + "k" : "₹0"}</span>
            ))}
          </div>
        </div>
        <div className="filterPair">
          <Field label="Minimum (₹)" type="number" min="0" placeholder="0" {...bind("minPrice")} />
          <Field label="Maximum (₹)" type="number" min="0" placeholder="No limit" {...bind("maxPrice")} />
        </div>
      </fieldset>
      {options("Property type", "type", [["", "Any"], ...types.map(t => [t, t])])}
      {options("Accommodation preference", "preference", [["", "All"], ...Object.entries(preferences)])}
      {options("Room sharing", "capacity", [["", "Any"], ...capacity.map((c,i) => [c, ["Single", "Any shared", "Double", "Triple", "Four"][i]])])}
      {options("Booking mode", "mode", [["", "Any"], ["bed", "Individual bed"], ["exclusive", "Entire room"]])}
      <fieldset>
        <legend>Stay dates</legend>
        <small>Without dates we show peak occupancy from today. A move-in date alone checks one night.</small>
        <div className="filterPair">
          <Field label="Move in" type="date" {...bind("start")} />
          <Field label="Move out" type="date" {...bind("end")} />
        </div>
        <Field label="Minimum available beds" type="number" min="1" placeholder="Any" {...bind("beds")} />
      </fieldset>
      <fieldset>
        <legend>Furnishing & amenities</legend>
        <div className="filterOptions">
          {[...new Set([...amenities, ...selected])].map(item => (
            <label key={item}>
              <input type="checkbox" checked={selected.includes(item)} onChange={e =>
                change("amenities", (e.target.checked ? [...selected, item] : selected.filter(x => x !== item)).join(","))} />
              {item}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
