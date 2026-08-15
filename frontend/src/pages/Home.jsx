import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import API from "../services/api";
import { motion } from "framer-motion";
import { Search, Verified, Headphones, BadgeCheck, ArrowRight, Building2, MapPin, Star, Image } from "lucide-react";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [featuredProperties, setFeaturedProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    API.get("/properties?available=true")
      .then((res) => {
        if (res.data.success) setFeaturedProperties(res.data.data.slice(0, 3));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/listings${searchQuery ? `?q=${encodeURIComponent(searchQuery)}` : ""}`);
  };

  const stats = [
    { value: "10+", label: "years", sub: "IN BUSINESS" },
    { value: "2M+", label: "beds", sub: "BEDS" },
    { value: "1,000+", label: "colleges", sub: "COLLEGES" },
    { value: "400+", label: "cities", sub: "CITIES" },
  ];

  const steps = [
    { num: 1, title: "Search", desc: "Find the perfect room by searching by university, city, or property name. Use filters to narrow down your choice.", icon: Search },
    { num: 2, title: "Book", desc: "Once you've found your home, click the book button. Our experts will guide you through the paperwork for free.", icon: BadgeCheck },
    { num: 3, title: "Move in", desc: "Receive your contract, pack your bags and head to your new home. Your student journey starts here.", icon: Building2 },
  ];

  const features = [
    { icon: Headphones, title: "24/7 Support", desc: "Our multilingual experts are always available to help you throughout your booking journey." },
    { icon: Verified, title: "Price Match Guarantee", desc: "Find the same room at a lower price elsewhere and we will match it. Guaranteed." },
    { icon: BadgeCheck, title: "Verified Listings", desc: "Every property on our platform is personally verified by our team for safety and quality." },
  ];

  const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
  const fadeUp = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.5 } } };

  return (
    <div className="min-h-screen">

      {/* ═══════════ HERO SECTION ═══════════ */}
      <section className="relative overflow-hidden bg-background-base">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8 md:py-12">
          <div className="grid md:grid-cols-2 gap-8 items-center">

            {/* Left: Content */}
            <motion.div variants={stagger} initial="hidden" animate="show">
              <motion.span variants={fadeUp} className="lp-badge mb-5">
                The Global Student Housing Marketplace
              </motion.span>

              <motion.h1 variants={fadeUp} className="text-4xl md:text-5xl font-extrabold leading-tight tracking-tight mt-4 text-text-primary">
                Search, explore and{" "}
                <span className="text-primary">
                  book your room!
                </span>
              </motion.h1>

              {/* Search Bar */}
              <motion.form variants={fadeUp} onSubmit={handleSearch} className="mt-8 flex items-center gap-2 max-w-xl">
                <div className="flex-1 relative">
                  <Search className="input-icon-left text-text-muted" />
                  <input
                    type="text"
                    placeholder="Search by city, university or property"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="lp-input input-has-icon-left"
                    id="hero-search-input"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-primary whitespace-nowrap flex items-center gap-1.5 text-sm"
                  id="hero-search-btn"
                >
                  Search
                </button>
              </motion.form>

              {/* Trust Badges */}
              <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-5 mt-6 text-sm text-text-secondary">
                {[
                  { icon: Verified, text: "Verified listings" },
                  { icon: Headphones, text: "24/7 expert support" },
                  { icon: BadgeCheck, text: "Online price guarantee" },
                ].map((badge) => {
                  const Icon = badge.icon;
                  return (
                    <span key={badge.text} className="flex items-center gap-1.5">
                      <Icon className="w-4 h-4 text-primary" />
                      {badge.text}
                    </span>
                  );
                })}
              </motion.div>
            </motion.div>

            {/* Right: Hero Illustration */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative hidden md:block"
            >
              <div className="relative rounded-2xl overflow-hidden shadow-2xl" style={{ aspectRatio: "4/3" }}>
                <img
                  src="/hero-room.png"
                  alt="Cozy student room"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&h=450&fit=crop";
                  }}
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════ STATS BAR ═══════════ */}
      <section className="border-t border-b border-border">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6">
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-50px" }}
            className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center"
          >
            {stats.map((stat) => (
              <motion.div key={stat.sub} variants={fadeUp}>
                <p className="text-3xl md:text-4xl font-extrabold text-text-primary">
                  {stat.value}
                </p>
                <p className="text-xs font-semibold uppercase tracking-widest mt-1 text-text-secondary">
                  {stat.sub}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ═══════════ REGIONAL SPOTLIGHT ═══════════ */}
      <section className="px-6 lg:px-8 py-10 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-2 text-text-secondary">
              Regional Spotlight
            </p>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-text-primary">
              Find Your Perfect College Home
            </h2>
          </div>
          <Link
            to="/listings"
            className="text-sm font-semibold flex items-center gap-1 hover:gap-2 transition-all text-primary"
            id="view-all-properties-link"
          >
            View all properties
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-50px" }}
          className="grid md:grid-cols-3 gap-6"
        >
          {loading
            ? [1, 2, 3].map((i) => (
                <div key={i} className="lp-card">
                  <div className="h-52 animate-pulse bg-surface-bright" />
                  <div className="p-4 space-y-3">
                    <div className="h-5 rounded animate-pulse w-3/4 bg-border" />
                    <div className="h-4 rounded animate-pulse w-1/2 bg-border" />
                  </div>
                </div>
              ))
            : featuredProperties.length > 0
            ? featuredProperties.map((property) => (
                <motion.div key={property._id} variants={fadeUp}>
                  <Link
                    to={`/property/${property._id}`}
                    className="lp-card group block"
                  >
                    <div className="relative h-52 overflow-hidden">
                      {property.images?.[0] ? (
                        <img
                          src={property.images[0]}
                          alt={property.title}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-surface-bright">
                          <Image className="w-10 h-10 text-text-muted" />
                        </div>
                      )}
                      <span className="absolute bottom-3 left-3 text-xs font-bold px-3 py-1.5 rounded-[12px] bg-primary text-white">
                        From ₹{property.price?.toLocaleString()}/mo
                      </span>
                      {property.type && (
                        <span className="absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md bg-primary/90 text-white">
                          {property.type}
                        </span>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-bold tracking-tight text-base text-text-primary">
                        {property.title}
                      </h3>
                      <p className="text-xs mt-1 flex items-center gap-1 text-text-secondary">
                        <MapPin className="w-3 h-3" />
                        {property.location}
                      </p>
                      {property.amenities && property.amenities.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {property.amenities.slice(0, 4).map((a, i) => (
                            <span key={i} className="amenity-tag">{a}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </Link>
                </motion.div>
              ))
            : (
              <div className="col-span-3 text-center py-12 text-text-secondary">
                <Building2 className="w-10 h-10 text-text-muted mb-2 mx-auto" />
                <p className="text-sm">No properties listed yet. Be the first!</p>
              </div>
            )}
        </motion.div>
      </section>

      {/* ═══════════ BOOKING STEPS ═══════════ */}
      <section className="bg-surface-bright border-t border-border">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10 text-center">
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-text-primary">
            Booking your room is as easy as 1-2-3
          </h2>
          <p className="mt-2 max-w-xl mx-auto text-sm text-text-secondary">
            Experience a seamless journey from finding your ideal home to moving in.
          </p>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-50px" }}
            className="grid md:grid-cols-3 gap-6 mt-8"
          >
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <motion.div key={step.num} variants={fadeUp} className="flex flex-col items-center">
                  <div className="step-circle">
                    {step.num}
                  </div>
                  <h3 className="text-lg font-bold mt-2 text-text-primary">
                    {step.title}
                  </h3>
                  <p className="text-sm mt-2 max-w-xs text-text-secondary">
                    {step.desc}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ═══════════ WHY STUDENTS CHOOSE US ═══════════ */}
      <section className="bg-primary">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10">
          <div className="grid md:grid-cols-2 gap-8 items-center">

            <motion.div
              variants={stagger}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-50px" }}
            >
              <motion.h2 variants={fadeUp} className="text-2xl md:text-3xl font-extrabold tracking-tight text-white mb-2">
                Why students choose
              </motion.h2>
              <motion.h2 variants={fadeUp} className="text-2xl md:text-3xl font-extrabold tracking-tight text-white mb-6">
                StayBuddy
              </motion.h2>

              <div className="space-y-5">
                {features.map((f) => {
                  const Icon = f.icon;
                  return (
                    <motion.div key={f.title} variants={fadeUp} className="flex items-start gap-4">
                      <div className="feature-icon">
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-white text-base">{f.title}</h3>
                        <p className="text-sm mt-1 text-white/75">
                          {f.desc}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>

            {/* Right: Image + Trust Badge */}
            <div className="relative hidden md:block">
              <div className="rounded-2xl overflow-hidden shadow-2xl">
                <img
                  src="/support-agent.png"
                  alt="Our support team"
                  className="w-full h-80 object-cover"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=600&h=400&fit=crop";
                  }}
                />
              </div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
                className="absolute -bottom-4 -right-4 rounded-xl p-4 shadow-xl bg-white"
              >
                <p className="text-3xl font-extrabold text-[#00B67A]">4.8/5</p>
                <p className="text-[10px] font-semibold uppercase tracking-wider mt-0.5 text-text-secondary">
                  Trustpilot Score
                </p>
                <div className="flex gap-0.5 mt-1">
                  {[1,2,3,4,5].map((i) => (
                    <Star key={i} className="w-3.5 h-3.5" style={{ color: i <= 4 ? "#00B67A" : "#D1D5DB", fill: i <= 4 ? "#00B67A" : "none" }} />
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════ CTA SECTION ═══════════ */}
      <section className="bg-surface-bright border-t border-border">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center gap-8 bg-white border border-border"
          >
            <div className="flex-1">
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-text-primary">
                Own a property near campus?
              </h2>
              <p className="mt-3 max-w-md text-sm text-text-secondary">
                List your space on StayBuddy and reach thousands of verified students. We handle the details, you handle the keys.
              </p>
              <div className="flex gap-3 mt-6">
                <Link to="/register" className="btn-primary text-sm" id="cta-start-listing">
                  Start Listing
                </Link>
                <Link to="/listings" className="btn-secondary text-sm" id="cta-how-it-works">
                  Browse Rooms
                </Link>
              </div>
            </div>
            <div className="shrink-0 hidden md:block">
              <div className="w-48 h-60 rounded-2xl flex items-center justify-center relative overflow-hidden bg-primary/5 border-2 border-dashed border-primary">
                <div className="text-center">
                  <Building2 className="w-10 h-10 text-primary mx-auto" />
                  <p className="text-xs font-medium mt-2 text-primary">
                    Your listing<br/>goes here
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

    </div>
  );
}