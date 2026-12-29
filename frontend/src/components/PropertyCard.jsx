import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import API from "../services/api";
import { motion } from "framer-motion";
import { MapPin, Star, Heart, Bed, Eye, Phone, Image, CheckCircle } from "lucide-react";

function PropertyCard({
  property,
  showActions = false,
  onDelete,
  onEdit,
  variant = "default", // "default" | "managed"
  initialWishlisted = false,
}) {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const avgRating = property.avgRating || 0;
  const reviewCount = property.reviews?.length || 0;

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.info("Please login to save properties");
      navigate("/login");
      return;
    }
    if (user.role === "owner") return;
    setWishlistLoading(true);
    try {
      const res = await API.put(`/users/wishlist/${property._id}`);
      if (res.data.success) {
        setWishlisted(res.data.added);
        toast.success(res.data.added ? "Saved to wishlist!" : "Removed from wishlist");
      }
    } catch {
      toast.error("Failed to update wishlist");
    }
    setWishlistLoading(false);
  };

  return (
    <motion.div
      whileHover={{ y: -3, boxShadow: "0 6px 24px rgba(26,22,16,0.08)" }}
      transition={{ duration: 0.2 }}
      className="bg-paper-card rounded-lg border border-line overflow-hidden group relative"
    >
      {/* Image */}
      <div className="relative overflow-hidden">
        <Link to={`/property/${property._id}`}>
          {property.images?.[0] ? (
            <img
              src={property.images[0]}
              alt={property.title}
              className="h-52 w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="h-52 w-full flex items-center justify-center bg-paper-warm">
              <Image className="w-10 h-10 text-ink-muted" />
            </div>
          )}
        </Link>

        {/* Price Badge — monospace, warm paper */}
        <span className="absolute top-3 right-3 bg-felt text-brass-light text-xs font-bold px-3 py-1.5 rounded font-mono shadow-sm">
          ₹{property.price?.toLocaleString()}/mo
        </span>

        {/* Verified stamp */}
        <span className="absolute top-3 left-3 verified-stamp">
          <CheckCircle className="w-3 h-3" />
          Verified
        </span>

        {/* Type badge */}
        {property.type && (
          <span className="absolute bottom-3 left-3 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded bg-felt/80 text-white font-mono">
            {property.type}
          </span>
        )}

        {/* Wishlist button */}
        {variant === "default" && user?.role !== "owner" && (
          <button
            onClick={handleWishlist}
            disabled={wishlistLoading}
            className={`absolute bottom-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all ${
              wishlisted
                ? "bg-stamp text-white shadow-md"
                : "bg-white/90 text-ink-soft hover:bg-white hover:text-stamp shadow-sm"
            }`}
            title={wishlisted ? "Remove from saved" : "Save property"}
          >
            <Heart className={`w-4 h-4 ${wishlisted ? "fill-white" : ""}`} />
          </button>
        )}

        {/* Availability badge for managed variant */}
        {variant === "managed" && (
          <span className={`absolute bottom-3 left-3 text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded font-mono ${property.available ? "bg-verified-light text-verified border border-verified/20" : "bg-stamp-light text-stamp border border-stamp/20"}`}>
            {property.available ? "Available" : "Unavailable"}
          </span>
        )}
      </div>

      <div className="p-4">
        {/* Title & Rating */}
        <div className="flex items-start justify-between gap-2">
          <Link to={`/property/${property._id}`}>
            <h2 className="font-semibold text-ink tracking-tight leading-snug hover:text-stamp transition-colors">
              {property.title}
            </h2>
          </Link>
          {reviewCount > 0 && (
            <span className="flex items-center gap-0.5 text-xs text-brass font-medium shrink-0 font-mono">
              <Star className="w-3.5 h-3.5 fill-brass text-brass" />
              {avgRating}
            </span>
          )}
        </div>

        {/* Location */}
        <p className="text-ink-soft text-sm mt-1 flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5" />
          {property.location}
        </p>

        {/* Amenity chips */}
        {property.amenities && property.amenities.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {property.amenities.slice(0, 3).map((a, i) => (
              <span
                key={i}
                className="amenity-tag"
              >
                {a}
              </span>
            ))}
          </div>
        )}

        {/* Managed variant: stats */}
        {variant === "managed" && (
          <div className="flex items-center gap-4 mt-3 text-xs text-ink-soft font-mono">
            <span className="flex items-center gap-1">
              <Bed className="w-3.5 h-3.5" />
              {property.capacity || "1 Sharing"}
            </span>
            <span className="flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" />
              {property.views || 0}
            </span>
            <span className="flex items-center gap-1">
              <Phone className="w-3.5 h-3.5" />
              {property.contactClicks || 0}
            </span>
          </div>
        )}

        {/* Default: View Details */}
        {!showActions && variant === "default" && (
          <Link
            to={`/property/${property._id}`}
            className="block mt-4 text-center btn-secondary text-sm"
          >
            View Details
          </Link>
        )}

        {/* Owner actions */}
        {showActions && (
          <div className="flex gap-2 mt-4">
            <button
              onClick={() => onEdit(property)}
              className="flex-1 btn-secondary text-sm"
            >
              Edit
            </button>
            <button
              onClick={() => onDelete(property._id)}
              className="flex-1 text-sm bg-stamp/5 text-stamp py-2 rounded-md border border-stamp/20 hover:bg-stamp/10 transition-colors"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default PropertyCard;