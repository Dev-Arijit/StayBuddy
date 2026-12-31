import { Link } from "react-router-dom";
import { Alerts } from "../Community";
import { useData } from "../../services/data";
import Stats from "../ui/StatCard";
import { Heading, SectionHeading, Result, Empty } from "../ui/Controls";
import PropertyCard from "../PropertyCard";
import { Activity } from "../dashboard/Bookings";

export default function StudentOverview() {
  const bookings = useData("/bookings/my");
  const account = useData("/users/dashboard");
  const rooms = useData("/properties?available=true");
  const recent = account.data?.recentlyViewed || [];
  const score = (p) => Number(recent.some((x) => x.location === p.location)) * 10 + (p.avgRating || 0);
  return (
    <div className="stack overview">
      <Heading title="Student dashboard">
        <Link className="btn" to="/listings">Find a room</Link>
      </Heading>
      <Result resource={bookings}>
        {(items) => {
          const active = items.filter((b) => b.status === "confirmed" && Date.parse(b.checkOut) > Date.now());
          const pending = items.filter((b) => b.status === "pending");
          const cancelling = items.filter((b) => b.cancellation === "pending");
          const current = [...new Set([...cancelling, ...pending, ...active])];
          return (
            <>
              <Stats items={[
                ["Active stays", active.length, "/student/bookings?status=active"],
                ["Pending bookings", pending.length, "/student/bookings?status=pending"],
                ["Cancellation requests", cancelling.length, "/student/bookings?status=cancellations"],
                ["Saved properties", account.data?.wishlist.length ?? "—", "/student/saved"],
              ]} />
              <SectionHeading title="Current bookings">
                <Link className="link" to="/student/bookings">All bookings</Link>
              </SectionHeading>
              {current.length ? <Activity items={current.slice(0, 4)} /> : <p>No active stays or pending requests.</p>}
            </>
          );
        }}
      </Result>
      <Alerts compact />
      <SectionHeading title="Available for you">
        <Link className="link" to="/listings">Explore all</Link>
      </SectionHeading>
      <Result resource={rooms}>
        {(items) => items.length ? (
          <div className="propertyGrid">
            {[...items].sort((a, b) => score(b) - score(a)).slice(0, 3).map((p) =>
              <PropertyCard property={p} key={p._id} />)}
          </div>
        ) : <Empty title="No available properties yet" />}
      </Result>
      <Result resource={account}>
        {() => recent.length > 0 && (
          <details>
            <summary>Recently viewed ({recent.length})</summary>
            <div className="propertyGrid">
              {recent.map((p) => <PropertyCard property={p} key={p._id} />)}
            </div>
          </details>
        )}
      </Result>
    </div>
  );
}
