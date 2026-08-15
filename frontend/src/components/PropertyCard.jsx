import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import API from "../services/api";
import { motion } from "framer-motion";
import { MapPin, Star, Heart, Bed, Eye, Phone, Image } from "lucide-react";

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
      whileHover={{ y: -4, boxShadow: "0 8px 30px rgba(0,0,0,0.08)" }}
      transition={{ duration: 0.2 }}
      className="bg-white rounded-[16px] border border-outline-variant overflow-hidden group relative"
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
            <div className="h-52 w-full flex items-center justify-center bg-surface-bright">
              <Image className="w-10 h-10 text-on-muted" />
            </div>
          )}
        </Link>

        {/* Price Badge */}
        <span className="absolute top-3 right-3 bg-primary text-white text-xs font-bold px-3 py-1.5 rounded-[12px] shadow-sm">
          ₹{property.price?.toLocaleString()}/mo
        </span>

        {/* Type badge */}
        {property.type && (
          <span className="absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md bg-black/50 text-white backdrop-blur-sm">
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
                ? "bg-danger text-white shadow-md"
                : "bg-white/90 text-text-secondary hover:bg-white hover:text-danger shadow-sm"
            }`}
            title={wishlisted ? "Remove from saved" : "Save property"}
          >
            <Heart className={`w-4 h-4 ${wishlisted ? "fill-white" : ""}`} />
          </button>
        )}

        {/* Availability badge for managed variant */}
        {variant === "managed" && (
          <span className={`absolute bottom-3 left-3 text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md ${property.available ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-red-50 text-red-700 border border-red-200"}`}>
            {property.available ? "Available" : "Unavailable"}
          </span>
        )}
      </div>

      <div className="p-4">
        {/* Title & Rating */}
        <div className="flex items-start justify-between gap-2">
          <Link to={`/property/${property._id}`}>
            <h2 className="font-semibold text-text-primary tracking-tight leading-snug hover:text-primary transition-colors">
              {property.title}
            </h2>
          </Link>
          {reviewCount > 0 && (
            <span className="flex items-center gap-0.5 text-xs text-amber-500 font-medium shrink-0">
              <Star className="w-3.5 h-3.5 fill-amber-400" />
              {avgRating}
            </span>
          )}
        </div>

        {/* Location */}
        <p className="text-text-secondary text-sm mt-1 flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5" />
          {property.location}
        </p>

        {/* Amenity chips */}
        {property.amenities && property.amenities.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {property.amenities.slice(0, 3).map((a, i) => (
              <span
                key={i}
                className="text-[10px] text-text-secondary bg-surface-bright px-2 py-0.5 rounded-md border border-border"
              >
                {a}
              </span>
            ))}
          </div>
        )}

        {/* Managed variant: stats */}
        {variant === "managed" && (
          <div className="flex items-center gap-4 mt-3 text-xs text-text-secondary">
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
              className="flex-1 text-sm bg-danger/5 text-danger py-2 rounded-[12px] border border-danger/20 hover:bg-danger/10 transition-colors"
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