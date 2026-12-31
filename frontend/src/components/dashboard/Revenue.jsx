import Availability from "./Availability";
import { useData, money } from "../../services/data";
import { Result, Heading } from "../ui/Controls";

import { Activity } from "./Bookings";
export default function Revenue() {
  const report = useData("/bookings/owner/stats"),
    bookings = useData("/bookings/owner");
  return (
    <div className="stack">
      <Heading
        title="Listing Performance & Availability"
        sub="Review bed capacity, current rates and occupants by date."
      />
      <Availability />
      <details className="stack">
        <summary>Booking history and agreed monthly rates · all listings</summary>
      <Result resource={report}>
        {({ stats, monthlyRevenue }) => (
          <div className="panel pad stack">
            <h2>{money(stats.totalRevenue)} combined monthly rates for confirmed and completed bookings</h2>
            <p>Agreed monthly rates by request month, excluding deposits. These are not payments received.</p>
            {monthlyRevenue.map((m) => (
              <div className="row" key={m.month}>
                <b>{m.month}</b>
                <progress
                  value={m.revenue}
                  max={Math.max(1, ...monthlyRevenue.map((x) => x.revenue))}
                />
                <small>
                  {m.count} · {money(m.revenue)}
                </small>
              </div>
            ))}
          </div>
        )}
      </Result>

      <Result resource={bookings}>
        {(items) => (
          <>
            <h2>
              Monthly rates requested ·{" "}
              {money(items.filter((b) => b.status === "pending").reduce((n, b) => n + b.amount, 0))}
            </h2>
            <h2>Recent confirmed and completed stays</h2>
            <Activity
              items={items
                .filter((b) => ["confirmed", "completed"].includes(b.status))
                .slice(0, 10)}
              owner
            />
          </>
        )}
      </Result>
      </details>
    </div>
  );
}
