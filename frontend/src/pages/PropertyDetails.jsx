import { Contact } from "../components/Community";
import { useState, useEffect } from "react";
import { useParams, useLocation, Link, useNavigate } from "react-router-dom";
import { MapPin, Share2, Check, Star } from "lucide-react";
import API from "../services/api";
import {
  useData,
  money,
  date,
  errorText,
  offersFor,
  quantity,
  occupancy,
  optionLabel,
} from "../services/data";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/AuthContext";
import { Choice, Result, Button, Crumbs, Field, Steps } from "../components/ui/Controls";
import Gallery from "../components/ui/Gallery";
import PropertyCard, { Save, PropertyRow } from "../components/PropertyCard";
import RoomAvailability, { Preference, Price, BedCount, AvailabilityStatus } from "../components/RoomAvailability";
export default function PropertyDetails({ booking }) {
  const { id } = useParams(),
    { user } = useAuth();
  const { search } = useLocation(),
    params = new URLSearchParams(search);
  const range = new URLSearchParams();
  for (const k of ["start", "end"]) if (params.get(k)) range.set(k, params.get(k));
  const validId = /^[a-f0-9]{24}$/i.test(id);
  const room = useData(
    !validId || (booking && !user)
      ? null
      : "/properties/" + id + "?" + range + (booking ? "&refresh=1" : ""),
  );
  const loaded = !!room.data;
  useEffect(() => {
    if (!booking && loaded && user?.role === "student")
      API.put("/users/recent/" + id).catch(() => {});
  }, [loaded, id, user?._id, user?.role, booking]);
  if (!validId)
    return (
      <div className="empty page">
        <h1>Invalid property link</h1>
        <Link className="btn" to="/listings">
          Explore properties
        </Link>
      </div>
    );
  if (booking && user?.role === "owner")
    return (
      <div className="page narrow stack">
        <h1>Student booking only</h1>
        <Link className="link" to={"/property/" + id + search}>
          View listing
        </Link>
      </div>
    );
  return (
    <div className="containerX page">
      <Result
        resource={room}
        recovery={
          <Link className="link" to="/listings">
            Explore other stays
          </Link>
        }
      >
        {(p) =>
          booking && user.role === "student" ? (
            <Request key={id} p={p} />
          ) : (
            <Detail key={id} p={p} user={user} />
          )
        }
      </Result>
    </div>
  );
}
function Detail({ p, user }) {
  const toast = useToast();

  const { state, search } = useLocation();
  const params = new URLSearchParams(search);
  const dates = new URLSearchParams();
  for (const k of ["start", "end"]) if (params.has(k)) dates.set(k, params.get(k));
  const similar = useData("/properties?type=" + encodeURIComponent(p.type) + "&" + dates);
  const go = useNavigate();
  const options = offersFor(p.rooms);
  const selected =
    options.find((o) => o.id === params.get("room") + ":" + params.get("mode")) ||
    options[0];
  const amenities = [...new Set([...p.amenities, ...(selected.room.amenities || [])])];
  function select(id) {
    const o = options.find((item) => item.id === id);
    params.set("mode", o.mode);
    params.set("room", o.roomKey);
    go("?" + params, { replace: true, state });
  }
  const book = new URLSearchParams(dates);
  book.set("mode", selected.mode);
  book.set("room", selected.roomKey);
  const owner = p.owner;
  const path = "/property/" + p._id;
  async function share() {
    try {
      await navigator.clipboard.writeText(location.href);
      toast.success("Link copied");
    } catch {
      toast.error("Copy the link from your address bar.");
    }
  }
  return (
    <div className="stack">
      <div className="between">
        <Crumbs to={state?.from || "/listings"} state={{ listKey: state?.listKey }} label="Explore">
          {p.type}
        </Crumbs>
        <button className="link" onClick={share}>
          <Share2 />
          Copy link
        </button>
      </div>
      <div className="between wrap detailTitle">
        <div>
          <h1>{p.title}</h1>
          <p className="row"><MapPin />{p.location} · {p.type}</p>
        </div>
        <Save property={p} full />
      </div>
      <div className="detail">
        <Gallery key={p.images.join()} property={p} />
        <aside className="panel pad stack bookingCard" aria-label="Choose your stay">
          <div className="between wrap">
            <h2>Choose your stay</h2>
            <AvailabilityStatus room={selected.room} />
          </div>
          <small>
            {dates.get("start")
              ? date(dates.get("start"))
              : dates.get("end")
                ? "Today"
                : "Peak bookings from today. Choose dates for exact availability."}
            {dates.get("end") && " – " + date(dates.get("end"))}
          </small>
          <BedCount room={selected.room} visual />
          {p.rooms.length === 1 && <Preference value={selected.preference} />}
          <Choices options={options} current={selected} onSelect={select} checked compact single={p.rooms.length === 1} />
          {!!selected.expectedDeposit && <small>Security deposit {money(selected.expectedDeposit)}</small>}
          {user?.role === "owner" ? (
            owner?._id === user._id && (
              <>
                <Link className="btn" to={"/owner/analytics?property=" + p._id}>Manage occupancy</Link>
                <Link className="link" to={"/owner/properties/" + p._id + "/edit"}>Edit property</Link>
              </>
            )
          ) : p.enabled ? (
            <Link className="btn" to={path + "/book?" + book} state={state}>
              {selected.ok ? "Request to book" : "Check other dates"}
            </Link>
          ) : (
            <p>Requests are closed for this property.</p>
          )}
          {owner && (
            <div className="hostInfo stack">
              <p>Listed by <b>{owner.name}</b></p>
              {user?.role === "student" && !p.archived && <Contact property={p._id} />}
              {!user && !p.archived && (
                <Link className="btn outline" to="/login" state={{ from: path + search }}>
                  Sign in to message owner
                </Link>
              )}
            </div>
          )}
        </aside>
        <div className="stack detailInfo">
          <h2>About this {p.type}</h2>
          <p className="prose">{p.description || "No description provided."}</p>
          <hr />
          <h2>Room availability</h2>
          {p.rooms.map((room) => (
            <RoomAvailability key={room.key} room={room} summary anonymous={false} />
          ))}
          <hr />
          <h2>Amenities</h2>
          <div className="row wrap amenities">
            {amenities.length ? amenities.map((a) => (
              <span className="row" key={a}><Check />{a}</span>
            )) : <p>No amenities listed.</p>}
          </div>
          <Reviews key={p._id} p={p} user={user} />
        </div>
      </div>
      {similar.data?.some((x) => x._id !== p._id) && (
        <>
          <h2>Similar properties</h2>
          <div className="propertyGrid">
            {similar.data
              .filter((x) => x._id !== p._id)
              .slice(0, 4)
              .map((x) => (
                <PropertyCard property={x} key={x._id} />
              ))}
          </div>
        </>
      )}
    </div>
  );
}
function Reviews({ p, user }) {
  const [reviews, set] = useState(p.reviews),
    [busy, loading] = useState(false),
    toast = useToast();
  const history = useData(user?.role === "student" ? "/bookings/my" : null);
  const canReview = history.data?.some(
    (b) =>
      b.property?._id === p._id && b.status === "completed" && Date.parse(b.checkOut) <= Date.now(),
  );
  async function submit(e) {
    e.preventDefault();
    loading(true);
    try {
      const { data } = await API.post(
        "/properties/" + p._id + "/reviews",
        Object.fromEntries(new FormData(e.target)),
      );
      set(data.data);
      toast.success("Review saved");
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      loading(false);
    }
  }
  return (
    <>
      <hr />
      <h2>Reviews ({reviews.length})</h2>
      {!reviews.length && <p>No reviews yet.</p>}
      {reviews.map((r) => (
        <article key={r._id}>
          <div className="between">
            <b>{r.user?.name || "Renter"}</b>
            <span className="row rating">
              <Star />
              {r.rating} · {date(r.createdAt)}
            </span>
          </div>
          <p>{r.review}</p>
        </article>
      ))}
      {canReview && (
        <form className="panel pad stack" onSubmit={submit}>
          <Field label="Your rating">
            <select name="rating">
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} / 5
                </option>
              ))}
            </select>
          </Field>
          <Field label="Your review">
            <textarea name="review" required />
          </Field>
          <Button busy={busy}>Save review</Button>
        </form>
      )}
    </>
  );
}
function Choices({ options, current, onSelect, checked, compact, single }) {
  return (
    <fieldset className="stack choicesList">
      <legend>Room and monthly rent</legend>
      {options.map((o) => (
        <Choice className="offer" key={o.id} type="radio"
          name="offer"
          checked={current.id === o.id}
          disabled={checked && !o.ok}
          onChange={() => onSelect(o.id)}
        >
          <span>
            <strong>{!single && o.name + " · "}{optionLabel(o.mode)}</strong>
            <Price mode={o.mode} amount={o.expected} />
            {single ? (
              !o.ok && <small>Unavailable</small>
            ) : (
              <>
                <small>
                  {o.name === occupancy(o.beds) ? "" : occupancy(o.beds) + " · "}
                  {checked ? o.ok ? quantity(o.free, "bed") + " available" : "Unavailable" : "Choose dates to check"}
                </small>
                <Preference value={o.preference} />
              </>
            )}
            {!compact && !!o.expectedDeposit && <small>Security deposit {money(o.expectedDeposit)}</small>}
            {!compact && !!o.amenities?.length && <small>{o.amenities.join(" · ")}</small>}
          </span>
        </Choice>
      ))}
    </fieldset>
  );
}
function Request({ p }) {
  const { search, state } = useLocation();
  const params = new URLSearchParams(search);
  const [selection, pick] = useState(
    (params.get("room") || p.rooms[0].key) + ":" + (params.get("mode") || "bed"),
  );
  const [review, freeze] = useState();
  const [step, set] = useState(0),
    [values, change] = useState({
      checkIn: params.get("start") || "",
      checkOut: params.get("end") || "",
      message: "",
    }),
    [busy, loading] = useState(false),
    [error, fail] = useState(""),
    [booking, done] = useState();
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const nights = (Date.parse(values.checkOut) - Date.parse(values.checkIn)) / 86400000;
  const range = useData(
    nights > 0
      ? "/properties/" + p._id + "?refresh=1&start=" + values.checkIn + "&end=" + values.checkOut
      : null,
  );
  const options = offersFor((range.data || p).rooms);
  const option = options.find((o) => o.id === selection) || options[0];
  async function submit(e) {
    e.preventDefault();
    fail("");
    if (!step) {
      if (!(nights > 0)) return fail("Choose a move-out date after move-in.");
      if (!range.data || !option.ok) return fail("Choose an available room and booking mode.");
      freeze(option);
      return set(1);
    }
    loading(true);
    try {
      const { data } = await API.post("/bookings", {
        ...values,
        mode: review.mode,
        roomKey: review.roomKey,
        expected: review.expected,
        expectedDeposit: review.expectedDeposit,
        propertyId: p._id,
      });
      done(data.data);
      set(2);
    } catch (e) {
      fail(errorText(e));
      if (e.response?.status === 409) {
        set(0);
        range.retry();
      }
    } finally {
      loading(false);
    }
  }
  const field = (k) => ({
    value: values[k],
    onChange: (e) => change({ ...values, [k]: e.target.value }),
  });
  return (
    <div className="narrow stack bookingFlow">
      <Crumbs state={state} to={"/property/" + p._id + search} label={p.title}>
        Booking request
      </Crumbs>
      <Steps items={["Dates", "Review", "Confirmation"]} step={step} />
      <div className="panel pad stack">
        <h1>{["Request to book", "Review request", "Booking request sent"][step]}</h1>
        <PropertyRow property={p}>
          <Preference value={(step ? review : option).preference} />
          <p>
            {p.location} · {(step ? review : option).name} ·{" "}
            <Price amount={(step ? review : option).expected} mode={(step ? review : option).mode} />
          </p>
        </PropertyRow>
        {step === 2 ? (
          <>
            <p role="status">Your request is pending the owner’s approval. Track the decision in My bookings.</p>
            <Link className="btn" to={"/student/bookings/" + booking._id}>
              Track request
            </Link>
          </>
        ) : !p.enabled ? (
          <p>Requests are closed.</p>
        ) : (
          <form className="stack" onSubmit={submit}>
            {!step ? (
              <>
                <div className="split">
                  <Field
                    label="Move-in date"
                    type="date"
                    required
                    min={tomorrow}
                    {...field("checkIn")}
                  />
                  <Field
                    label="Move-out date"
                    type="date"
                    min={values.checkIn || tomorrow}
                    required
                    {...field("checkOut")}
                  />
                </div>
                <Choices
                  options={options}
                  current={option}
                  onSelect={pick}
                  checked={!!range.data}
                />
                {nights > 0 && !range.data && !range.error && (
                  <p role="status">Checking availability…</p>
                )}
                {range.error && (
                  <p role="alert">
                    {range.error}{" "}
                    <button type="button" className="link" onClick={range.retry}>
                      Try again
                    </button>
                  </p>
                )}
                <p>
                  {option.mode === "bed"
                    ? "Reserves one bed."
                    : "Exclusive occupancy reserves all beds for you."}
                </p>
                <Field label="Message to owner (optional)">
                  <textarea maxLength={2000} {...field("message")} />
                </Field>
              </>
            ) : (
              <>
                <b>
                  {date(values.checkIn)} – {date(values.checkOut)} · {nights} nights
                </b>
                <p>
                  {optionLabel(review.mode)} · <Price amount={review.expected} mode={review.mode} />
                </p>
                <p>Security deposit · {money(review.expectedDeposit)}</p>
                <p>Sending this request does not confirm your stay. The owner must approve it first.</p>
                <p>{values.message}</p>
              </>
            )}
            {error && (
              <p role="alert">
                {error}{" "}
                <Link className="link" to="/student/profile/edit">
                  Check profile
                </Link>
              </p>
            )}
            <div className="between">
              {step === 1 && (
                <button type="button" className="btn outline" disabled={busy} onClick={() => set(0)}>
                  Edit dates
                </button>
              )}
              <Button busy={busy} disabled={!step && nights > 0 && (!range.data || !option.ok)}>
                {step ? "Send request" : "Review request"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
