import { createElement, useRef, useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight, ArrowUpRight, BedSingle, BedDouble, Building2, ChevronLeft,
  ChevronRight, Hotel, House, MapPin, Search, Users, Wallet,
} from "lucide-react";
import { types, money, useData, preferences, ownerLink } from "../services/data";
import { useAuth } from "../context/AuthContext";
import PropertyCard from "../components/PropertyCard";
import { Result, Empty, Button, IconButton } from "../components/ui/Controls";
import { Faq } from "./Info";
import "./Home.css";

const categories = [
  ["Private rooms", "capacity=Single+Room", BedSingle],
  ["Shared rooms", "capacity=Shared+Room", BedDouble],
  ["PGs", "type=PG", House],
  ["Hostels", "type=Hostel", Hotel],
  ["Apartments", "type=Apartment", Building2],
];

function Finder() {
  const navigate = useNavigate();
  function find(e) {
    e.preventDefault();
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(e.currentTarget)) {
      if (value.trim()) params.set(key, value.trim());
    }
    navigate("/listings?" + params);
  }
  return (
    <form className="homeFinder" role="search" aria-label="Find accommodation" onSubmit={find}>
      <label>
        <span><MapPin />Where are you moving?</span>
        <input name="q" placeholder="City, area or college" />
      </label>
      <label>
        <span><House />Property type</span>
        <select name="type">
          <option value="">All types</option>
          {types.map((type) => <option key={type}>{type}</option>)}
        </select>
      </label>
      <label>
        <span><Wallet />Monthly budget</span>
        <select name="maxPrice">
          <option value="">Any budget</option>
          {[3000, 5000, 8000, 10000, 15000, 20000, 30000].map((n) => (
            <option key={n} value={n}>Up to {money(n)}</option>
          ))}
        </select>
      </label>
      <label>
        <span><Users />Preference</span>
        <select name="preference">
          <option value="">Any</option>
          {Object.entries(preferences).map(([key, name]) => (
            <option key={key} value={key}>{name}</option>
          ))}
        </select>
      </label>
      <Button type="submit"><Search />Search</Button>
    </form>
  );
}

function Hero() {
  return (
    <section className="homeHero">
      <div className="homeCopy">
        <h1>A place to stay.<br /><strong>A place to belong.</strong></h1>
        <p>Find rooms, PGs and hostels near your college. Share with friends or find a space of your own.</p>
      </div>
      <div className="snapshots" aria-hidden="true">
        <img src="/study.jpg" alt="" fetchPriority="high" />
        <img src="/Room.webp" alt="" />
        <svg className="loop" viewBox="0 0 124 62">
          <path d="M3 8C24 46 72 37 67 13C61 -14 18 48 115 48M102 35L119 48L102 59" />
        </svg>
        <svg className="rays" viewBox="0 0 56 54">
          <path d="M6 27L12 6M20 33L44 14M29 46L52 43" />
        </svg>
      </div>
      <Finder />
    </section>
  );
}

function Collection({ items }) {
  const rail = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    function measure() {
      const start = el.scrollLeft <= 1;
      const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1;
      setEdges((prev) => prev.start === start && prev.end === end ? prev : { start, end });
    }
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    el.addEventListener("scroll", measure);
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", measure);
    };
  }, [items.length]);
  function move(direction) {
    const el = rail.current;
    const step = el.firstElementChild.offsetWidth + parseFloat(getComputedStyle(el).columnGap);
    el.scrollBy({ left: direction * step });
  }
  function browse(e) {
    if (e.target !== rail.current || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    move(e.key === "ArrowLeft" ? -1 : 1);
  }
  if (!items.length) return <Empty title="No available stays yet">
    <Link className="link" to="/listings">Explore properties</Link>
  </Empty>;
  return (
    <>
      <div className="between collectionHead">
        <div>
          <h2 id="featured-title">Find your kind of home.</h2>
          <p>Compare monthly rent and available beds.</p>
        </div>
        <div className="row">
          <Link className="link" to="/listings">View all <ArrowRight /></Link>
          {!(edges.start && edges.end) && <>
            <IconButton label="Previous stays" disabled={edges.start} onClick={() => move(-1)}>
              <ChevronLeft />
            </IconButton>
            <IconButton label="Next stays" disabled={edges.end} onClick={() => move(1)}>
              <ChevronRight />
            </IconButton>
          </>}
        </div>
      </div>
      <div className="stayRail" ref={rail} onKeyDown={browse} role="region" aria-roledescription="carousel" tabIndex={0} aria-labelledby="featured-title">
        {items.slice(0, 10).map((p) => <PropertyCard key={p._id} property={p} />)}
      </div>
    </>
  );
}

function Browse({ items }) {
  const locations = [...new Set(items.map((p) => p.location?.trim()).filter(Boolean))];
  return (
    <section className="browseHomes">
      <h2>Browse by stay type</h2>
      <nav aria-label="Accommodation types">
        {categories.map(([name, query, Icon]) => (
          <Link to={"/listings?" + query} key={name}>
            {createElement(Icon)}{name}<ArrowUpRight />
          </Link>
        ))}
      </nav>
      {!!locations.length && <div className="row wrap places">
        <b>Popular locations</b>
        {locations.slice(0, 5).map((place) => (
          <Link key={place} to={"/listings?q=" + encodeURIComponent(place)}>
            <MapPin />{place}
          </Link>
        ))}
      </div>}
    </section>
  );
}

const steps = [
  ["Find a room", "Compare rent, room types and available beds near your college."],
  ["Request your dates", "Pick a room or bed and send your dates to the owner."],
  ["Wait for approval", "Check My bookings for the owner’s decision before planning your move."],
  ["Manage your stay", "Message your host, review your booking or request a cancellation."],
];

export default function Home() {
  const { user } = useAuth();
  const rooms = useData("/properties?available=true");
  const available = (rooms.data || [])
    .filter((p) => p.available && p.offer?.room?.free > 0)
    .sort((a, b) => (b.views || 0) - (a.views || 0));
  // Prefer complete listings, retaining view order within each group.
  const featured = [...available].sort((a, b) =>
    Number(!!b.images?.length) - Number(!!a.images?.length) ||
    Number(!!b.offer.room.preference) - Number(!!a.offer.room.preference)
  );
  return (
    <div className="containerX homePage">
      <Hero />
      <section className="featured">
        <Result resource={rooms}>{() => <Collection items={featured} />}</Result>
      </section>
      <Browse items={available} />
      <section className="living">
        <div className="livingPhoto">
          <img src="/Hostel.webp" loading="lazy" alt="A shared bedroom with bunk beds and a study desk" />
          <div>
            <h2>Sharing a room?</h2>
            <p>Ask about quiet hours, storage and shared bills before you move in.</p>
            <Link to="/listings?capacity=Shared+Room">Explore shared rooms <ArrowRight /></Link>
          </div>
        </div>
        <div>
          <h2>How StayBuddy works</h2>
          <ol>
            {steps.map(([title, body]) => <li key={title}><h3>{title}</h3><p>{body}</p></li>)}
          </ol>
        </div>
      </section>
      <section className="hostInvite">
        <div>
          <h2>Have a room near campus?</h2>
          <p>Set your rent, manage bed availability and respond to student requests in one place.</p>
          <Link className="btn" to={ownerLink(user)}>List Your Property <ArrowRight /></Link>
        </div>
        <img src="/campus.webp" loading="lazy" alt="A campus apartment building" />
      </section>
      <Faq />
    </div>
  );
}
