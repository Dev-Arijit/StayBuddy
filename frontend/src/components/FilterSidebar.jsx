import { preferences, types, capacity, amenities, roomLabel } from "../services/data";
import { Field } from "./ui/Controls";
export default function FilterSidebar({ query, change, clear }) {
  const selected = query.get("amenities")?.split(",") || [];
  function toggle(a) {
    change(
      "amenities",
      (selected.includes(a) ? selected.filter((x) => x !== a) : [...selected, a]).join(","),
    );
  }
  function select(label, key, options) {
    return (
      <Field label={label}>
        <select value={query.get(key) || ""} onChange={(e) => change(key, e.target.value)}>
          <option value="">{key === "preference" ? "All" : "Any"}</option>
          {options.map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </select>
      </Field>
    );
  }
  function checkbox(a) {
    return (
      <label className="row check" key={a}>
        <input type="checkbox" checked={selected.includes(a)} onChange={() => toggle(a)} />
        {a}
      </label>
    );
  }
  return (
    <aside className="panel pad stack filters">
      <div className="between">
        <h3>Filters</h3>
        <button className="link" onClick={clear}>
          Clear all
        </button>
      </div>
      {select(
        "Property type",
        "type",
        types.map((t) => [t, t]),
      )}
      <div className="row">
        {["minPrice", "maxPrice"].map((k, i) => (
          <Field
            key={k}
            label={i ? "Max ₹" : "Min ₹"}
            type="number"
            min="0"
            placeholder={i ? "Any" : "0"}
            value={query.get(k) || ""}
            onChange={(e) => change(k, e.target.value)}
          />
        ))}
      </div>
      {query.get("maxPrice") && Number(query.get("minPrice")) > Number(query.get("maxPrice")) && (
        <small className="danger">Minimum exceeds maximum rent.</small>
      )}
      {select("Accommodation preference", "preference", Object.entries(preferences))}
      {select(
        "Room sharing",
        "capacity",
        capacity.map((t) => [t, roomLabel(t)]),
      )}
      <Field
        label="Move in"
        type="date"
        value={query.get("start") || ""}
        onChange={(e) => change("start", e.target.value)}
      />
      <Field
        label="Move out"
        type="date"
        value={query.get("end") || ""}
        onChange={(e) => change("end", e.target.value)}
      />
      <Field
        label="Minimum free beds"
        type="number"
        min="1"
        value={query.get("beds") || ""}
        onChange={(e) => change("beds", e.target.value)}
      />
      {select("Booking mode", "mode", [
        ["bed", "Per bed"],
        ["exclusive", "Entire room"],
      ])}

      <fieldset>
        <legend>Furnishing & amenities</legend>
        {amenities.slice(0, 10).map(checkbox)}
      </fieldset>
      <details>
        <summary>
          More amenities ({selected.filter((a) => !amenities.slice(0, 10).includes(a)).length}{" "}
          selected)
        </summary>
        {[...new Set([...amenities, ...selected])].slice(10).map(checkbox)}
      </details>
    </aside>
  );
}
