import { Link } from "react-router-dom";
import { Alerts } from "../Community";
import { useData } from "../../services/data";
import { Result, Heading, SectionHeading } from "../ui/Controls";
import Stats from "../ui/StatCard";
import { Activity } from "./Bookings";

export default function DashboardOverview() {
  const today = new Date().toISOString().slice(0, 10);
  const properties = useData("/properties/owner/me?start=" + today);
  const bookings = useData("/bookings/owner");
  const report = "/owner/analytics?start=" + today;
  return (
    <div className="stack overview">
      <Heading title="Owner dashboard" />
      <Result resource={properties}>
        {(list) => {
          const rooms = list.flatMap((p) => p.rooms);
          const total = (key) => rooms.reduce((sum, r) => sum + r[key], 0);
          const beds = total("beds"), booked = total("peak");
          return (
            <>
              <SectionHeading title="Capacity today">
                <Link className="link" to={report}>Performance & availability</Link>
              </SectionHeading>
              <Stats items={[
                ["Properties", list.length, "/owner/properties"],
                ["Available rooms", rooms.filter((r) => r.free > 0).length, report],
                ["Free beds", total("free"), report],
                ["Booked beds", booked + " / " + beds, report],
                ["Occupancy", beds ? Math.round(100 * booked / beds) + "%" : "—", report],
              ]} />
            </>
          );
        }}
      </Result>
      <Result resource={bookings}>
        {(items) => {
          const pending = items.filter((b) => b.status === "pending");
          const cancelling = items.filter((b) => b.cancellation === "pending");
          const confirmed = items.filter((b) => b.status === "confirmed");
          const recent = [...items].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
          return (
            <>
              <Stats items={[
                ["Booking requests", pending.length, "/owner/bookings?status=pending"],
                ["Cancellation requests", cancelling.length, "/owner/bookings?status=cancellations"],
                ["Confirmed bookings", confirmed.length, "/owner/confirmed"],
              ]} />
              <SectionHeading title="Recent booking activity">
                <Link className="link" to="/owner/bookings">Manage requests</Link>
              </SectionHeading>
              <Activity owner items={recent.slice(0, 4)} updates />
              <details>
                <summary>Upcoming move-ins</summary>
                <Activity owner items={confirmed.filter((b) => Date.parse(b.checkIn) > Date.now())
                  .sort((a, b) => a.checkIn.localeCompare(b.checkIn))} />
              </details>
            </>
          );
        }}
      </Result>
      <Alerts compact />
    </div>
  );
}
