import { Alerts } from "../Community";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useData, quantity } from "../../services/data";
import { Result, Heading, Status } from "../ui/Controls";
import Stats from "../ui/StatCard";
import RoomAvailability from "../RoomAvailability";
import { Activity } from "./Bookings";
export default function DashboardOverview() {
  const { user } = useAuth(),
    rooms = useData("/properties/owner/me"),
    bookings = useData("/bookings/owner");
  return (
    <div className="stack">
      <Heading
        title={"Welcome back, " + user.name.split(" ")[0]}
        sub="Your properties and booking requests"
      >
        <Link className="btn addProperty" to="/owner/properties/add">
          <Plus />
          Add property
        </Link>
      </Heading>
      <Result resource={rooms}>
        {(list) => (
          <Result resource={bookings}>
            {(items) => (
              <>
                <Stats
                  items={[
                    ["Total properties", list.length, "/owner/properties"],
                    [
                      "Available",
                      list.filter((p) => p.available).length,
                      "/owner/properties?status=available",
                    ],
                    [
                      "Pending requests",
                      items.filter((b) => b.status === "pending").length,
                      "/owner/bookings?status=pending",
                    ],
                    [
                      "Confirmed",
                      items.filter((b) => b.status === "confirmed").length,
                      "/owner/bookings?status=confirmed",
                    ],
                  ]}
                />
                <p>
                  Peak bookings from today · {quantity(list.flatMap((p) => p.rooms).length, "room")}{" "}
                  ·{" "}
                  {quantity(
                    list.flatMap((p) => p.rooms).reduce((n, r) => n + r.free, 0),
                    "bed",
                  )}{" "}
                  free · {list.flatMap((p) => p.rooms).reduce((n, r) => n + r.peak, 0)} reserved
                </p>
                <Link className="link" to="/owner/bookings?status=cancellations">
                  Cancellation requests ({items.filter((b) => b.cancellation === "pending").length})
                </Link>
                <Link className="link" to="/owner/analytics">
                  Manage availability
                </Link>
                <div className="split">
                  <div className="stack">
                    <h2>Pending requests</h2>
                    {items.some((b) => b.status === "pending") ? (
                      <Activity
                        owner
                        items={items.filter((b) => b.status === "pending").slice(0, 5)}
                      />
                    ) : (
                      <p>You’re caught up. No pending requests.</p>
                    )}
                    <Link className="link" to="/owner/bookings">
                      Manage bookings
                    </Link>
                  </div>
                  <div className="stack">
                    <h2>Listing performance</h2>
                    <div className="panel rows">
                      {list.length ? (
                        list.slice(0, 5).map((p) => (
                          <Link
                            key={p._id}
                            to={"/owner/analytics?property=" + p._id}
                            className="between wrap"
                          >
                            <div>
                              <b>{p.title}</b>
                              <p>
                                {quantity(
                                  p.rooms.reduce((sum, r) => sum + r.free, 0),
                                  "bed",
                                )}{" "}
                                available · {p.views || 0} views · {p.contactClicks || 0} contacts
                              </p>
                            </div>
                            <Status value={p.status} />
                            {p.rooms.map((r) => (
                              <RoomAvailability key={r.key} room={r} anonymous={false} />
                            ))}
                          </Link>
                        ))
                      ) : (
                        <p>Publish your first listing to track interest.</p>
                      )}
                    </div>
                    <Link className="link" to="/owner/analytics">
                      View analytics
                    </Link>
                  </div>
                </div>
              </>
            )}
          </Result>
        )}
      </Result>
      <Result resource={bookings}>
        {(items) => (
          <>
            <h2>Upcoming move-ins</h2>
            <Activity
              owner
              items={items
                .filter((b) => b.status === "confirmed" && b.checkIn > new Date().toISOString())
                .sort((a, b) => a.checkIn.localeCompare(b.checkIn))
                .slice(0, 3)}
            />
          </>
        )}
      </Result>
      <Alerts compact />
    </div>
  );
}
