import { Alerts } from "../Community";
import { Link, useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useData } from "../../services/data";
import Stats from "../ui/StatCard";
import { Heading, Result, Empty } from "../ui/Controls";
import PropertyCard from "../PropertyCard";
import { Activity } from "../dashboard/Bookings";
export default function StudentOverview() {
  const { user } = useAuth(),
    navigate = useNavigate();
  const bookings = useData("/bookings/my"),
    account = useData("/users/dashboard"),
    rooms = useData("/properties?available=true");
  return (
    <div className="stack">
      <Heading
        title={"Welcome back, " + user.name.split(" ")[0]}
        sub="Find and manage your next stay."
      />
      {bookings.data?.length > 0 && (
        <section className="stack">
          <div className="between wrap">
            <h2>Latest booking</h2>
            {["cancelled", "rejected"].includes(bookings.data[0].status) && (
              <Link className="link" to="/listings">
                Find another stay
              </Link>
            )}
          </div>
          <Activity items={bookings.data.slice(0, 1)} />
        </section>
      )}
      <div className="banner pad stack">
        <h2>Find a room near campus</h2>
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            navigate("/listings?q=" + encodeURIComponent(e.target.q.value));
          }}
        >
          <input aria-label="Location" placeholder="City, area or college" name="q" />
          <button className="btn" aria-label="Search">
            <Search />
          </button>
        </form>
      </div>
      <Result resource={bookings}>
        {(items) => (
          <>
            <Stats
              items={[
                ["Bookings", items.length, "/student/bookings"],
                [
                  "Pending",
                  items.filter((b) => b.status === "pending").length,
                  "/student/bookings?status=pending",
                ],
                [
                  "Confirmed",
                  items.filter((b) => b.status === "confirmed").length,
                  "/student/bookings?status=confirmed",
                ],
                [
                  "Saved",
                  user.wishlist?.length ?? account.data?.wishlist.length ?? "—",
                  "/student/saved",
                ],
              ]}
            />
            <div className="row wrap">
              <Link className="link" to="/student/messages">
                Messages
              </Link>
              <Link className="link" to="/student/profile/edit">
                Edit profile
              </Link>
              {["rejected", "cancelled"].map((k) => (
                <Link key={k} to={"/student/bookings?status=" + k}>
                  {items.filter((b) => b.status === k).length} {k}
                </Link>
              ))}
            </div>
          </>
        )}
      </Result>
      <div className="between">
        <h2>Recommended for you</h2>
        <Link className="link" to="/listings">
          View all
        </Link>
      </div>
      <Result resource={rooms}>
        {(items) => {
          const recent = account.data?.recentlyViewed || [];
          const score = (p) =>
            Number(recent.some((x) => x.location === p.location)) * 10 + (p.avgRating || 0);
          return items.length ? (
            <div className="cards">
              {[...items]
                .sort((a, b) => score(b) - score(a))
                .slice(0, 3)
                .map((p) => (
                  <PropertyCard property={p} key={p._id} />
                ))}
            </div>
          ) : (
            <Empty title="No available properties yet" />
          );
        }}
      </Result>
      <Result resource={account}>
        {(data) =>
          data.recentlyViewed.length > 0 && (
            <>
              <h2>Recently viewed</h2>
              <div className="cards">
                {data.recentlyViewed.map((p) => (
                  <PropertyCard property={p} key={p._id} />
                ))}
              </div>
            </>
          )
        }
      </Result>
      <Alerts compact />
    </div>
  );
}
