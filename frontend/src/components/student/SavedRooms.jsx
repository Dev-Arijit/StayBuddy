import { Link } from "react-router-dom";
import { useData } from "../../services/data";
import { Result, Empty } from "../ui/Controls";
import PropertyCard from "../PropertyCard";
export default function SavedRooms() {
  const account = useData("/users/dashboard");
  return (
    <div className="stack">
      <h1>Saved properties</h1>
      <Result resource={account}>
        {(data) =>
          data.wishlist.length ? (
            <div className="propertyGrid">
              {data.wishlist.map((p) => (
                <PropertyCard key={p._id} property={p} onRemove={account.retry} />
              ))}
            </div>
          ) : (
            <Empty title="No saved properties">
              <Link className="link" to="/listings">
                Explore properties
              </Link>
            </Empty>
          )
        }
      </Result>
    </div>
  );
}
