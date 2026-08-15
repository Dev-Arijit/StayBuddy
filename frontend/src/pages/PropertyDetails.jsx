import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import PropertyCard from "../components/PropertyCard";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  ArrowLeft, MapPin, Star, Share2, Heart, FileText, Bed, Home, Eye, Wifi,
  CheckCircle, ShieldCheck, Gavel, ScrollText, Send, Ban, ArrowRight, AlertCircle
} from "lucide-react";

export default function PropertyDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const [property, setProperty] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [similarProperties, setSimilarProperties] = useState([]);

  // Wishlist
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  // Booking form
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);

  // Review form
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [canReview, setCanReview] = useState(false);
  const [hasReviewed, setHasReviewed] = useState(false);

  useEffect(() => {
    setLoading(true);
    setActiveImage(0);

    API.get(`/properties/${id}`)
      .then((res) => {
        if (res.data.success) {
          const p = res.data.data;
          setProperty(p);

          // Check wishlist
          if (user) {
            API.get("/users/dashboard")
              .then((dashRes) => {
                if (dashRes.data.success) {
                  const wishlistIds = dashRes.data.data.wishlist.map((w) =>
                    typeof w === "string" ? w : w._id
                  );
                  setIsWishlisted(wishlistIds.includes(id));
                }
              })
              .catch(() => {});

            // Check if user has an eligible booking for review
            API.get("/bookings/my")
              .then((bookRes) => {
                if (bookRes.data.success) {
                  const eligible = bookRes.data.data.find(
                    (b) =>
                      b.property?._id === id &&
                      (b.status === "completed" || b.status === "confirmed")
                  );
                  setCanReview(!!eligible);
                  const alreadyReviewed = p.reviews?.some(
                    (r) => r.user?._id === user._id || r.user === user._id
                  );
                  setHasReviewed(!!alreadyReviewed);
                }
              })
              .catch(() => {});

            // Track recently viewed
            API.put(`/users/recent/${id}`).catch(() => {});
          }
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));

    // Fetch similar properties
    API.get("/properties")
      .then((res) => {
        if (res.data.success) {
          setSimilarProperties(res.data.data.filter((p) => p._id !== id).slice(0, 3));
        }
      })
      .catch(() => {});
  }, [id, user]);

  const toggleWishlist = async () => {
    if (!user) {
      toast.info("Please login to save properties");
      navigate("/login");
      return;
    }
    setWishlistLoading(true);
    try {
      const res = await API.put(`/users/wishlist/${property._id}`);
      if (res.data.success) {
        setIsWishlisted(res.data.added);
        toast.success(res.data.added ? "Added to saved rooms!" : "Removed from saved rooms");
      }
    } catch {
      toast.error("Failed to update wishlist");
    }
    setWishlistLoading(false);
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.info("Please login to book this property");
      navigate("/login");
      return;
    }
    if (user.role === "owner") {
      toast.warning("Owners cannot book properties. Please use a student account.");
      return;
    }
    if (!checkIn || !checkOut) {
      toast.error("Please select check-in and check-out dates");
      return;
    }
    if (new Date(checkIn) >= new Date(checkOut)) {
      toast.error("Check-out must be after check-in");
      return;
    }

    setBookingLoading(true);
    try {
      const res = await API.post("/bookings", {
        propertyId: property._id,
        checkIn,
        checkOut,
        message: bookingMessage,
      });
      if (res.data.success) {
        toast.success("Booking request sent! The owner will review it shortly.");
        setCheckIn("");
        setCheckOut("");
        setBookingMessage("");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Booking failed. Please try again.");
    }
    setBookingLoading(false);
  };

  const handleReview = async (e) => {
    e.preventDefault();
    setReviewLoading(true);
    try {
      const res = await API.post(`/properties/${id}/reviews`, {
        rating: reviewRating,
        review: reviewText,
      });
      if (res.data.success) {
        toast.success("Review submitted!");
        setHasReviewed(true);
        setProperty((prev) => ({ ...prev, reviews: res.data.data }));
        setReviewText("");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to submit review");
    }
    setReviewLoading(false);
  };

  const contactOwner = async () => {
    try {
      await API.put(`/properties/${property._id}/contact`);
    } catch {}
  };

  // Spec icons mapping
  const specIcons = {
    "Room Type": Bed,
    "Property Type": Home,
    "Views": Eye,
    "WiFi": Wifi,
  };

  if (loading) {
    return (
      <div className="min-h-screen p-8 animate-fade-in">
        <div className="max-w-6xl mx-auto">
          <div className="h-8 w-48 skeleton mb-4" />
          <div className="h-80 skeleton rounded-xl mb-4" />
          <div className="flex gap-3 mb-8">
            {[1, 2, 3].map((i) => <div key={i} className="h-20 w-28 skeleton rounded-lg" />)}
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-4">
              <div className="h-8 w-3/4 skeleton" />
              <div className="h-4 w-1/2 skeleton" />
              <div className="h-32 w-full skeleton mt-4" />
            </div>
            <div className="h-72 w-full skeleton rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-error mb-3 mx-auto" />
          <h2 className="text-xl font-semibold text-on-surface">Property Not Found</h2>
          <Link to="/listings" className="text-primary text-sm mt-2 inline-block hover:underline">
            ← Back to Listings
          </Link>
        </div>
      </div>
    );
  }

  const avgRating = property.avgRating || 0;
  const reviewCount = property.reviews?.length || 0;

  return (
    <div className="min-h-screen animate-fade-in">
      <div className="max-w-6xl mx-auto px-6 lg:px-8 py-8">

        {/* Breadcrumb */}
        <Link to="/listings" className="flex items-center gap-1 text-on-surface-variant text-sm hover:text-primary transition-colors mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Listings
        </Link>

        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <span className="badge-available text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md">
            {property.capacity || "Studio Suite"}
          </span>
          {property.type && (
            <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md bg-primary/10 text-primary border border-primary/20">
              {property.type}
            </span>
          )}
          <span className="text-on-surface-variant text-sm flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            {property.location}
          </span>
        </div>

        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-on-surface tracking-tight">
              {property.title}
            </h1>
            {reviewCount > 0 && (
              <div className="flex items-center gap-2 mt-2">
                <div className="flex items-center gap-0.5">
                  {[1,2,3,4,5].map((s) => (
                    <Star key={s} className="w-3.5 h-3.5" style={{ color: s <= Math.round(avgRating) ? "#F59E0B" : "#D1D5DB" }} fill={s <= Math.round(avgRating) ? "#F59E0B" : "none"} />
                  ))}
                </div>
                <span className="text-sm text-on-surface-variant">{avgRating} ({reviewCount} review{reviewCount > 1 ? "s" : ""})</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href);
                toast.info("Link copied!");
              }}
              className="w-9 h-9 rounded-lg border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-primary hover:border-primary transition-colors"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              onClick={toggleWishlist}
              disabled={wishlistLoading}
              className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors ${
                isWishlisted
                  ? "border-red-400 text-red-400 bg-red-50"
                  : "border-outline-variant text-on-surface-variant hover:text-red-400 hover:border-red-400"
              }`}
            >
              <Heart className="w-4 h-4" fill={isWishlisted ? "currentColor" : "none"} />
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* LEFT COLUMN */}
          <div className="md:col-span-2 space-y-4">

            {/* Main Image */}
            <div className="relative rounded-xl overflow-hidden">
              <img
                src={
                  property.images?.[activeImage] ||
                  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&h=500&fit=crop"
                }
                alt="main"
                className="w-full h-80 object-cover"
              />
              <span className="absolute bottom-3 left-3 bg-black/50 text-white text-xs px-2.5 py-1 rounded-md backdrop-blur-sm">
                {activeImage + 1} of {property.images?.length || 1} Photos
              </span>
            </div>

            {/* Thumbnails */}
            {property.images?.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {property.images.map((img, index) => (
                  <img
                    key={index}
                    src={img}
                    alt="thumb"
                    onClick={() => setActiveImage(index)}
                    className={`h-16 w-24 flex-shrink-0 object-cover rounded-lg cursor-pointer border-2 transition-colors ${
                      activeImage === index ? "border-primary" : "border-outline-variant hover:border-on-muted"
                    }`}
                  />
                ))}
              </div>
            )}

            {/* Description */}
            <div className="bg-white rounded-xl border border-outline-variant p-6">
              <h2 className="text-lg font-semibold text-on-surface tracking-tight flex items-center gap-2 mb-3">
                <FileText className="w-5 h-5 text-primary" />
                Description
              </h2>
              <p className="text-on-surface-variant text-sm leading-relaxed">
                {property.description || "Experience premium student living in this beautifully maintained space. Designed for focused students who value comfort and convenience."}
              </p>

              {/* Room Specs */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-4 border-t border-outline-variant">
                {[
                  { label: "Room Type", value: property.capacity || "Private" },
                  { label: "Property Type", value: property.type || "Room" },
                  { label: "Views", value: property.views || 0 },
                  { label: "WiFi", value: property.amenities?.includes("High-Speed WiFi") ? "Included" : "Check listing" },
                ].map((spec) => {
                  const IconComp = specIcons[spec.label];
                  return (
                    <div key={spec.label} className="text-center">
                      <IconComp className="w-4.5 h-4.5 text-on-muted mx-auto mb-1" />
                      <p className="text-[10px] uppercase tracking-wider text-on-muted">{spec.label}</p>
                      <p className="text-sm font-medium text-on-surface">{spec.value}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Amenities & House Rules */}
            <div className="grid md:grid-cols-2 gap-3">
              <div className="bg-white rounded-xl border border-outline-variant p-6">
                <h2 className="text-lg font-semibold text-on-surface tracking-tight flex items-center gap-2 mb-4">
                  <ShieldCheck className="w-5 h-5 text-primary" />
                  Amenities
                </h2>
                <div className="space-y-2.5">
                  {(property.amenities?.length > 0
                    ? property.amenities
                    : ["High-Speed WiFi", "Air Conditioning", "In-unit Laundry"]
                  ).map((a, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-on-surface-variant">
                      <CheckCircle className="w-4 h-4 text-tertiary" />
                      {a}
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-xl border border-outline-variant p-6">
                <h2 className="text-lg font-semibold text-on-surface tracking-tight flex items-center gap-2 mb-4">
                  <Gavel className="w-5 h-5 text-error" />
                  House Rules
                </h2>
                <div className="space-y-2.5">
                  {["No smoking indoors", "Quiet hours 10PM – 8AM", "No overnight guests", "No sub-letting", "Keep common areas clean"].map((rule, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-on-surface-variant">
                      <ScrollText className="w-4 h-4 text-on-muted" />
                      {rule}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Reviews */}
            <div className="bg-white rounded-xl border border-outline-variant p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-on-surface tracking-tight flex items-center gap-2">
                  <Star className="w-5 h-5 text-primary" />
                  Reviews
                  {reviewCount > 0 && (
                    <span className="text-sm font-normal text-on-surface-variant ml-1">
                      ({avgRating} ★ · {reviewCount} review{reviewCount > 1 ? "s" : ""})
                    </span>
                  )}
                </h2>
              </div>

              {property.reviews?.length === 0 && (
                <p className="text-sm text-on-surface-variant mb-4">No reviews yet.</p>
              )}

              {property.reviews?.length > 0 && (
                <div className="space-y-4 mb-6">
                  {property.reviews.map((r, i) => (
                    <div key={i} className="flex gap-3 p-4 rounded-xl bg-surface-bright border border-outline-variant">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-bold shrink-0">
                        {r.user?.name?.charAt(0) || "?"}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-semibold text-on-surface">{r.user?.name || "Anonymous"}</span>
                          <div className="flex">
                            {[1,2,3,4,5].map((s) => (
                              <Star key={s} className="w-3 h-3" style={{ color: s <= r.rating ? "#F59E0B" : "#D1D5DB" }} fill={s <= r.rating ? "#F59E0B" : "none"} />
                            ))}
                          </div>
                        </div>
                        {r.review && <p className="text-sm text-on-surface-variant">{r.review}</p>}
                        <p className="text-xs text-on-muted mt-1">{new Date(r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Review Form */}
              {user && canReview && !hasReviewed && (
                <form onSubmit={handleReview} className="border-t border-outline-variant pt-4">
                  <p className="text-sm font-semibold text-on-surface mb-3">Leave a Review</p>
                  <div className="flex items-center gap-1 mb-3">
                    {[1,2,3,4,5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setReviewRating(s)}
                        className="focus:outline-none"
                      >
                        <Star className="w-6 h-6" style={{ color: s <= reviewRating ? "#F59E0B" : "#D1D5DB" }} fill={s <= reviewRating ? "#F59E0B" : "none"} />
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={3}
                    placeholder="Share your experience..."
                    className="input-base w-full text-sm resize-none mb-3"
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                  />
                  <button
                    type="submit"
                    disabled={reviewLoading}
                    className="btn-primary text-sm py-2 px-4 disabled:opacity-50"
                  >
                    {reviewLoading ? "Submitting..." : "Submit Review"}
                  </button>
                </form>
              )}

              {user && hasReviewed && (
                <p className="text-sm text-tertiary flex items-center gap-1 mt-2">
                  <CheckCircle className="w-4 h-4" />
                  You've reviewed this property.
                </p>
              )}
            </div>
          </div>

          {/* RIGHT SIDEBAR - Booking Card */}
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-outline-variant p-6 sticky top-20 shadow-sm">
              <div className="flex items-baseline gap-1 mb-1">
                <span className="text-3xl font-bold text-on-surface">₹{property.price?.toLocaleString()}</span>
                <span className="text-on-surface-variant text-sm">/month</span>
              </div>
              <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md inline-block mb-4 ${property.available ? "badge-available" : "badge-maintenance"}`}>
                {property.available ? "Available" : "Unavailable"}
              </span>

              {property.available ? (
                <form onSubmit={handleBooking} className="space-y-3 mb-4">
                  <div>
                    <label className="text-[10px] uppercase tracking-wider text-on-muted block mb-1">Move-in Date</label>
                    <input
                      type="date"
                      className="input-base w-full text-sm"
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      min={new Date().toISOString().split("T")[0]}
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-wider text-on-muted block mb-1">Move-out Date</label>
                    <input
                      type="date"
                      className="input-base w-full text-sm"
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      min={checkIn || new Date().toISOString().split("T")[0]}
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-wider text-on-muted block mb-1">Message to Owner</label>
                    <textarea
                      rows={2}
                      placeholder="Introduce yourself..."
                      className="input-base w-full text-sm resize-none"
                      value={bookingMessage}
                      onChange={(e) => setBookingMessage(e.target.value)}
                    />
                  </div>

                  {/* Cost Breakdown */}
                  <div className="border-t border-outline-variant pt-3 space-y-1.5">
                    <div className="flex justify-between text-sm">
                      <span className="text-on-surface-variant">Monthly Rent</span>
                      <span className="text-on-surface">₹{(property.price || 0).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-on-surface-variant">Broker Fee</span>
                      <span className="text-tertiary">₹0</span>
                    </div>
                    <div className="flex justify-between text-sm font-semibold pt-1 border-t border-outline-variant">
                      <span className="text-on-surface-variant">Security Deposit</span>
                      <span className="text-primary">₹{(property.price || 0).toLocaleString()}</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={bookingLoading}
                    className="btn-primary w-full py-3 text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                    onClick={contactOwner}
                  >
                    {bookingLoading ? (
                      <>
                        <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                        Sending Request...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Request to Book
                      </>
                    )}
                  </button>
                  <p className="text-[10px] text-on-muted text-center">Free cancellation within 24 hours of booking</p>
                </form>
              ) : (
                <div className="text-center py-4 mb-4">
                  <Ban className="w-8 h-8 text-on-muted mb-2 mx-auto" />
                  <p className="text-sm text-on-surface-variant">This property is currently not available for booking.</p>
                </div>
              )}

              {/* Owner */}
              <div className="border-t border-outline-variant pt-4">
                <p className="text-[10px] uppercase tracking-wider text-on-muted mb-2">Managed By</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary text-sm font-bold">
                      {property.owner?.name?.charAt(0) || "R"}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-on-surface">{property.owner?.name || "Property Manager"}</p>
                      <p className="text-xs text-on-muted">{property.owner?.phone || "Verified Owner"}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Similar Rooms */}
        {similarProperties.length > 0 && (
          <section className="mt-8 pt-6 border-t border-outline-variant">
            <div className="flex justify-between items-end mb-4">
              <div>
                <h2 className="text-xl font-bold text-on-surface tracking-tight">Similar Rooms nearby</h2>
                <p className="text-sm text-on-surface-variant mt-1">Based on location and preferences</p>
              </div>
              <Link to="/listings" className="text-primary text-sm font-medium hover:underline flex items-center gap-1">
                View all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid md:grid-cols-3 gap-5">
              {similarProperties.map((p) => (
                <PropertyCard key={p._id} property={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}