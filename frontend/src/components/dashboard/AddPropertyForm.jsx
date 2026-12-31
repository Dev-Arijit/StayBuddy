import Modal from "../ui/Modal";
import { useEffect, useState, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { Upload, X, Sparkles, CheckCircle } from "lucide-react";
import API from "../../services/api";
import { preferences, types, amenities, errorText, useData, money } from "../../services/data";
import { Choice, Field, Button, Steps, Result, Empty, Crumbs } from "../ui/Controls";
const steps = ["Basics", "Location", "Rooms", "Pricing", "Photos", "Review"];
export default function AddPropertyForm() {
  const { id } = useParams(),
    rooms = useData(id ? "/properties/owner/me" : null);
  if (!id) return <Editor />;
  return (
    <Result resource={rooms}>
      {(list) => {
        const p = list.find((r) => r._id === id);
        return p ? <Editor key={id} property={p} /> : <Empty title="Listing not found" />;
      }}
    </Result>
  );
}
function Preview({ image }) {
  const ref = useRef(null);
  useEffect(() => {
    if (typeof image === "string") return;
    const url = URL.createObjectURL(image);
    ref.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [image]);
  return (
    <img ref={ref} src={typeof image === "string" ? image : undefined} alt="Listing preview" />
  );
}
function Editor({ property: p }) {
  const [removing, ask] = useState(null);
  const [step, move] = useState(0),
    [busy, set] = useState(false),
    [error, fail] = useState(""),
    [saved, done] = useState();
  const [values, update] = useState({
    title: p?.title || "",
    type: p?.type || "Room",
    location: p?.location || "",
    capacity: p?.capacity || "Single",
    description: p?.description || "",
    price: p?.price || "",
    available: p?.enabled ?? true,
  });
  const blank = () => ({
    key: crypto.randomUUID(),
    name: "",
    beds: 1,
    rent: "",
    mode: "bed",
    exclusive: "",
    state: "open",
    amenities: [],
  });
  const [units, edit] = useState(
    () =>
      p?.rooms.map((r) => ({ ...r, exclusive: r.autoExclusive ? "" : r.exclusive })) || [blank()],
  );
  function patch(i, changes) {
    edit(units.map((r, j) => (i === j ? { ...r, ...changes } : r)));
  }
  const [selected, choose] = useState(p?.amenities || []),
    [images, photos] = useState(p?.images || []);
  function bind(k) {
    return { value: values[k], onChange: (e) => update({ ...values, [k]: e.target.value }) };
  }
  function go(i) {
    fail("");
    move(i);
    window.scrollTo(0, 0);
  }
  async function generate() {
    if (!values.title.trim()) return fail("Enter a title first.");
    set(true);
    fail("");
    try {
      const { data } = await API.post("/ai/generate-description", {
        ...values,
        price: units[0].rent,
        capacity: units[0].beds + " beds",
        amenities: selected,
      });
      update((v) => ({ ...v, description: data.data.description }));
    } catch {
      fail("AI description unavailable. Please write your own description.");
    } finally {
      set(false);
    }
  }
  function upload(e) {
    const files = Array.from(e.target.files);
    e.target.value = "";
    if (
      files.length + images.length > 6 ||
      files.some((f) => !f.type.startsWith("image/") || f.size > 5242880)
    )
      return fail("Choose up to six images, each under 5 MB.");
    photos([...images, ...files]);
    fail("");
  }
  async function submit(e) {
    e.preventDefault();
    if (!values.title.trim()) return fail("Enter a property title.");
    if (step >= 1 && !values.location.trim()) return fail("Enter the location.");
    if (step >= 2 && units.some((r) => !r.name.trim())) return fail("Name each room.");
    if (
      step === 3 &&
      units.some(
        (r) =>
          (r.from && r.from >= r.until) ||
          (r.maintenanceFrom && r.maintenanceFrom >= r.maintenanceUntil),
      )
    )
      return fail("Each end date must be after its start date.");
    if (step < 5) return go(step + 1);
    const form = new FormData();
    for (const [k, v] of Object.entries(values))
      form.append(k, typeof v === "string" ? v.trim() : v);
    form.set(
      "rooms",
      JSON.stringify(
        units.map(
          ({
            key,
            name,
            beds,
            rent,
            exclusive,
            mode,
            preference,
            state,
            deposit,
            amenities,
            from,
            until,
            maintenanceFrom,
            maintenanceUntil,
          }) => ({
            key,
            name,
            beds,
            rent,
            exclusive,
            mode,
            preference,
            state,
            deposit,
            amenities,
            from,
            until,
            maintenanceFrom,
            maintenanceUntil,
          }),
        ),
      ),
    );
    form.set("price", units[0].rent);
    form.set("capacity", units[0].beds + " Sharing");
    for (const a of selected.length ? selected : p ? [""] : []) form.append("amenities", a);
    form.append("existingImages", JSON.stringify(images.filter((f) => typeof f === "string")));
    images.forEach((f) => {
      if (typeof f !== "string") form.append("images", f);
    });
    set(true);
    fail("");
    try {
      const { data } = await API({
        method: p ? "put" : "post",
        url: p ? "/properties/" + p._id : "/properties",
        data: form,
        timeout: 120000,
      });
      done(data.data);
    } catch (e) {
      fail(errorText(e));
    } finally {
      set(false);
    }
  }
  const gallery = (
    <div className="uploads">
      {images.map((img, i) => (
        <div key={typeof img === "string" ? img : img.name + i}>
          <Preview image={img} />
          {step === 4 && (
            <>
              <button
                className="icon"
                type="button"
                aria-label={"Remove photo " + (i + 1)}
                onClick={() => photos(images.filter((_, j) => j !== i))}
              >
                <X />
              </button>
              {i === 0 ? (
                <small>Cover photo</small>
              ) : (
                typeof img === typeof images[0] && (
                  <button
                    type="button"
                    className="link"
                    onClick={() => photos([img, ...images.filter((_, j) => j !== i)])}
                  >
                    Make cover
                  </button>
                )
              )}
            </>
          )}
        </div>
      ))}
    </div>
  );
  if (saved)
    return (
      <div className="empty panel">
        <CheckCircle />
        <h1>{p ? "Changes saved" : "Property published"}</h1>
        <Link className="btn" to={"/property/" + saved._id}>
          View property
        </Link>
        <Link className="link" to="/owner/properties">
          My properties
        </Link>
      </div>
    );
  return (
    <div className="stack narrow propertyEditor">
      <Crumbs to="/owner/properties" label="My properties">
        {p ? "Edit" : "New listing"}
      </Crumbs>
      <h1>{p ? "Edit property" : "Add property"}</h1>
      <Steps items={steps} step={step} />
      <form className="panel pad stack" onSubmit={submit}>
        <fieldset disabled={busy} className="stack" key={step}>
          <legend>{steps[step]}</legend>
          {step === 0 && (
            <>
              <Field label="Property title" required pattern=".*\S.*" {...bind("title")} />
              <Field label="Property type">
                <select {...bind("type")}>
                  {types.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </Field>
              <Field label="Description">
                <textarea rows="5" {...bind("description")} />
              </Field>
              <button type="button" className="link" onClick={generate}>
                <Sparkles />
                Draft with AI
              </button>
            </>
          )}
          {step === 1 && (
            <>
              <Field label="Address and location" required pattern=".*\S.*" {...bind("location")} />
              <p>
                Include the neighbourhood, city and nearby campus. This address is shown publicly.
              </p>
            </>
          )}
          {step === 2 && (
            <>
              {units.map((r, i) => (
                <section key={r.key} className="stack unitFields">
                  <div className="between">
                    <h3>Room {i + 1}</h3>
                    {units.length > 1 && (
                      <button
                        type="button"
                        className="danger"
                        onClick={() => ask(r)}
                      >
                        Remove room
                      </button>
                    )}
                  </div>
                  <div className="split">
                    <Field
                      label="Room name or number"
                      required
                      value={r.name}
                      onChange={(e) => patch(i, { name: e.target.value })}
                    />
                    <Field
                      label="Total beds in this room"
                      required
                      type="number"
                      min="1"
                      max="100"
                      value={r.beds}
                      onChange={(e) => patch(i, { beds: e.target.value })}
                    />
                  </div>
                  <Field label="Accommodation preference">
                    <select
                      required
                      value={r.preference || ""}
                      onChange={(e) => patch(i, { preference: e.target.value })}
                    >
                      <option value="">Select preference</option>
                      {Object.entries(preferences).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field
                    label="Room amenities (comma separated)"
                    defaultValue={r.amenities.join(", ")}
                    onChange={(e) =>
                      patch(i, {
                        amenities: e.target.value
                          .split(",")
                          .map((a) => a.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                </section>
              ))}
              <button className="link" type="button" onClick={() => edit([...units, blank()])}>
                + Add room
              </button>
              <h3>Amenities</h3>
              <div className="split">
                {[...new Set([...amenities, ...selected])].map((a) => (
                  <Choice className="row" key={a} type="checkbox"
                    checked={selected.includes(a)}
                    onChange={() =>
                      choose(
                        selected.includes(a) ? selected.filter((v) => v !== a) : [...selected, a],
                      )
                    }
                  >
                    {a}
                  </Choice>
                ))}
              </div>
            </>
          )}
          {step === 3 && (
            <>
              {units.map((r, i) => (
                <section className="stack unitFields" key={r.key}>
                  <h3>
                    {r.name} · {r.beds} {Number(r.beds) === 1 ? "bed" : "beds"}
                  </h3>
                  <Field label="How students can book">
                    <select value={r.mode} onChange={(e) => patch(i, { mode: e.target.value })}>
                      <option value="bed">Per bed</option>
                      <option value="both">Bed or entire room</option>
                      <option value="exclusive">Entire room only</option>
                    </select>
                  </Field>
                  <Field
                    label="Monthly base rent per bed (₹)"
                    required
                    min="1"
                    type="number"
                    value={r.rent}
                    onChange={(e) => patch(i, { rent: e.target.value })}
                  />
                  {r.mode !== "bed" && (
                    <Field
                      label="Exclusive monthly rent (₹) · defaults to bed rent × capacity"
                      min="1"
                      type="number"
                      placeholder="Use bed rent × capacity"
                      value={r.exclusive ?? ""}
                      onChange={(e) => patch(i, { exclusive: e.target.value })}
                    />
                  )}
                  <Field
                    label="Security deposit per booking (₹, optional)"
                    type="number"
                    min="0"
                    max="100000000"
                    value={r.deposit ?? ""}
                    onChange={(e) => patch(i, { deposit: e.target.value })}
                  />
                  <Field label="Room state">
                    <select value={r.state} onChange={(e) => patch(i, { state: e.target.value })}>
                      <option value="open">Open</option>
                      <option value="maintenance">Under maintenance</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </Field>
                  {["Availability", "Maintenance"].map((label, j) => {
                    const [a, b] = j ? ["maintenanceFrom", "maintenanceUntil"] : ["from", "until"];
                    return (
                      <div className="split" key={a}>
                        {[a, b].map((k) => (
                          <Field
                            key={k}
                            label={label + (k === a ? " from" : " until (exclusive)")}
                            type="date"
                            required={!!(r[a] || r[b])}
                            min={k === b ? r[a] : undefined}
                            value={r[k] || ""}
                            onChange={(e) => patch(i, { [k]: e.target.value })}
                          />
                        ))}
                      </div>
                    );
                  })}
                </section>
              ))}
              <Choice className="row" type="checkbox"
                checked={values.available}
                onChange={(e) => update({ ...values, available: e.target.checked })}
              >
                Available for booking requests
              </Choice>
            </>
          )}
          {step === 4 && (
            <>
              <label className="empty upload">
                <Upload />
                Upload property photos
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  multiple
                  onChange={upload}
                />
                JPEG, PNG, WebP or AVIF · Up to 6 images · 5 MB each
              </label>
              {gallery}
            </>
          )}
          {step === 5 && (
            <>
              <h2>{values.title}</h2>
              <p>{values.location}</p>
              <b>Monthly options · {values.available ? "Available" : "Unavailable"}</b>
              {units.map((r) => (
                <p className="previewRoom" key={r.key}>
                  {r.name} · {r.beds} {Number(r.beds) === 1 ? "bed" : "beds"} ·{" "}
                  {preferences[r.preference]} · Deposit {money(r.deposit || 0)} · {r.state} ·{" "}
                  {r.mode !== "exclusive" && money(r.rent) + " per bed "}
                  {r.mode !== "bed" &&
                    (r.exclusive ? money(r.exclusive) : "Bed rent × capacity") +
                      " entire room"}{" "}
                  · {r.amenities.join(", ")}
                </p>
              ))}
              <p>{values.description}</p>
              <p>{selected.join(" · ")}</p>
              {gallery}
              <p>Review your listing before making it public.</p>
            </>
          )}
        </fieldset>
        {error && <p role="alert">{error}</p>}
        <div className="between">
          {step ? (
            <button type="button" className="btn outline" disabled={busy} onClick={() => go(step - 1)}>
              Back
            </button>
          ) : (
            <Link to="/owner/properties">Cancel</Link>
          )}
          <Button busy={busy}>
            {step === 5 ? (p ? "Save changes" : "Publish property") : "Next"}
          </Button>
        </div>
      </form>
      {removing && (
        <Modal title="Remove room?" onClose={() => ask(null)}>
          <p>Remove {removing.name || "this room"} from the draft? The listing changes only when you save.</p>
          <div className="between wrap">
            <Button variant="secondary" onClick={() => ask(null)}>Keep room</Button>
            <Button variant="destructive" onClick={() => {
              edit(units.filter((room) => room.key !== removing.key));
              ask(null);
            }}>Remove room</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
