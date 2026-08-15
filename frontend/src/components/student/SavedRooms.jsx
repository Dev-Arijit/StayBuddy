import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../../services/api";
import { motion } from "framer-motion";
import { Bookmark, Heart, MapPin, Users, Image, ArrowRight } from "lucide-react";

export default function SavedRooms() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/users/dashboard")
      .then((res) => { if (res.data.success) setWishlist(res.data.data.wishlist); })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const removeFromWishlist = async (propertyId) => {
    try {
      await API.put(`/users/wishlist/${propertyId}`);
      setWishlist((prev) => prev.filter((p) => p._id !== propertyId));
    } catch (err) {
      console.error(err);
    }
  };

  const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
  const fadeUp = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <motion.h1 variants={fadeUp} className="text-2xl font-bold text-text-primary tracking-tight mb-1">Saved Rooms</motion.h1>
      <motion.p variants={fadeUp} className="text-sm text-text-secondary mb-5">
        Properties you&apos;ve saved for later. Click to view details.
      </motion.p>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-card rounded-[16px] border border-border overflow-hidden">
              <div className="h-40 skeleton" />
              <div className="p-4 space-y-3">
                <div className="h-5 skeleton w-3/4 rounded-lg" />
                <div className="h-4 skeleton w-1/2 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      ) : wishlist.length === 0 ? (
        <motion.div variants={fadeUp} className="bg-card rounded-[16px] border border-border p-12 text-center">
          <Bookmark className="w-10 h-10 text-text-muted mb-3 mx-auto" />
          <h3 className="text-lg font-medium text-text-primary mb-1">No saved rooms</h3>
          <p className="text-text-secondary text-sm mb-4">
            Browse listings and click the heart icon to save rooms here.
          </p>
          <Link to="/listings" className="btn-primary text-sm inline-flex items-center gap-2">
            Explore Listings <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {wishlist.map((property) => (
            <motion.div
              key={property._id}
              variants={fadeUp}
              className="bg-card rounded-[16px] border border-border overflow-hidden group hover:border-primary/30 hover:shadow-md transition-all"
            >
              {/* Image */}
              <div className="relative h-40 bg-surface-hover">
                {property.images && property.images[0] ? (
                  <img
                    src={property.images[0]}
                    alt={property.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Image className="w-8 h-8 text-text-muted" />
                  </div>
                )}
                {/* Remove button */}
                <button
                  onClick={() => removeFromWishlist(property._id)}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center hover:bg-danger/80 transition-colors"
                >
                  <Heart className="w-4 h-4 text-danger fill-danger" />
                </button>
                {/* Price badge */}
                <span className="absolute bottom-3 right-3 bg-primary text-white text-xs font-bold px-3 py-1.5 rounded-[12px]">
                  ₹{property.price?.toLocaleString()}/mo
                </span>
              </div>

              {/* Details */}
              <div className="p-4">
                <Link
                  to={`/property/${property._id}`}
                  className="text-text-primary font-semibold tracking-tight hover:text-primary transition-colors"
                >
                  {property.title}
                </Link>
                <p className="text-xs text-text-secondary mt-1 flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {property.location}
                </p>
                <div className="flex items-center gap-3 mt-3 pt-3 border-t border-border">
                  <span className="text-xs text-text-muted flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {property.capacity || "—"}
                  </span>
                  {property.amenities && property.amenities.length > 0 && (
                    <span className="text-xs text-text-muted">
                      {property.amenities.length} amenities
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
