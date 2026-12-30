import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, MapPin, House, Wallet, Search, ArrowUpRight } from "lucide-react";
import { types, money, useData, ownerLink } from "../services/data";
import { useAuth } from "../context/AuthContext";
import PropertyCard from "../components/PropertyCard";
import { Result, Empty } from "../components/ui/Controls";
import { How, Faq } from "./Info";
export default function Home() {
  const navigate = useNavigate(),
    { user } = useAuth(),
    rooms = useData("/properties?available=true");
  function find(e) {
    e.preventDefault();
    const params = new URLSearchParams();
    for (const [k, v] of new FormData(e.target)) if (v.trim()) params.set(k, v.trim());
    navigate("/listings?" + params);
  }
  return (
    <>
      <section className="hero">
        <div className="containerX">
          <h1>
            Find Your Perfect Stay,
            <br />
            <span>Near Your Campus.</span>
          </h1>
          <p>Explore rooms, PGs, hostels and apartments near your college.</p>
          <form className="finder" onSubmit={find}>
            <label>
              <MapPin />
              <span>
                Location
                <input name="q" placeholder="City, area or college" />
              </span>
            </label>
            <label>
              <House />
              <span>
                Property type
                <select name="type">
                  <option value="">All types</option>
                  {types.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </span>
            </label>
            <label>
              <Wallet />
              <span>
                Monthly budget
                <select name="maxPrice">
                  <option value="">Any budget</option>
                  {[3000, 5000, 8000, 10000, 15000, 20000, 30000].map((n) => (
                    <option key={n} value={n}>
                      Up to {money(n)}
                    </option>
                  ))}
                </select>
              </span>
            </label>
            <button className="btn">
              <Search />
              Find Rooms
            </button>
          </form>
          <div className="hostLink">
            Have a place to rent?{" "}
            <Link className="link" to={ownerLink(user)}>
              List your property <ArrowRight />
            </Link>
          </div>
        </div>
      </section>
      <div className="containerX sections">
        <section>
          <h2>Featured properties</h2>
          <Result resource={rooms}>
            {(items) => {
              return items.length ? (
                <>
                  <div className="cards">
                    {[...items]
                      .sort((a, b) => b.views - a.views)
                      .slice(0, 3)
                      .map((p) => (
                        <PropertyCard key={p._id} property={p} />
                      ))}
                  </div>
                </>
              ) : (
                <Empty title="No available stays yet">
                  <Link className="link" to="/listings">
                    See all properties
                  </Link>
                </Empty>
              );
            }}
          </Result>
        </section>
        <section>
          <div className="between">
            <h2>Browse by category</h2>
            <Link className="link" to="/listings">
              Explore all <ArrowRight />
            </Link>
          </div>
          <div className="categories">
            {types.slice(0, 4).map((t) => (
              <Link key={t} to={"/listings?type=" + t}>
                <img src={"/" + t + ".webp"} alt="" />
                <span className="between">
                  {t}s<ArrowUpRight />
                </span>
              </Link>
            ))}
          </div>
        </section>
        <How />

        <Faq />
      </div>
    </>
  );
}
