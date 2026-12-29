import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import API from "../services/api";
import { motion } from "framer-motion";
import { Search, Verified, Headphones, BadgeCheck, ArrowRight, Building2, MapPin, Star, Image, CheckCircle } from "lucide-react";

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
    { num: "01", title: "Search", desc: "Find the perfect room by searching by university, city, or property name. Use filters to narrow down your choice.", icon: Search },
    { num: "02", title: "Book", desc: "Once you've found your home, click the book button. Our experts will guide you through the paperwork for free.", icon: BadgeCheck },
    { num: "03", title: "Move in", desc: "Receive your contract, pack your bags and head to your new home. Your student journey starts here.", icon: Building2 },
  ];

  const features = [
    { icon: Headphones, title: "24/7 Support", desc: "Our multilingual experts are always available to help you throughout your booking journey." },
    { icon: Verified, title: "Price Match Guarantee", desc: "Find the same room at a lower price elsewhere and we will match it. Guaranteed." },
    { icon: BadgeCheck, title: "Verified Listings", desc: "Every property on our platform is personally verified by our team for safety and quality." },
  ];

  const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
  const fadeUp = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.5 } } };

  return (
    <div className="min-h-screen bg-paper">

      {/* ═══════════ HERO SECTION ═══════════ */}
      <section className="relative overflow-hidden bg-felt">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 md:py-16">
          <div className="grid md:grid-cols-2 gap-10 items-center">

            {/* Left: Content */}
            <motion.div variants={stagger} initial="hidden" animate="show">
              <motion.span variants={fadeUp} className="inline-block text-[10px] font-semibold uppercase tracking-[0.15em] text-brass-light font-mono bg-white/[0.06] px-3 py-1.5 rounded mb-5">
                The Student Room Directory
              </motion.span>

              <motion.h1 variants={fadeUp} className="text-4xl md:text-5xl font-bold leading-[1.1] tracking-tight mt-4 text-white font-display">
                Find your perfect{" "}
                <span className="text-brass-light">
                  room today
                </span>
              </motion.h1>

              <motion.p variants={fadeUp} className="mt-4 text-base text-white/60 max-w-md leading-relaxed">
                Search verified student accommodation near your campus. Trusted by thousands of students across the country.
              </motion.p>

              {/* Search Bar */}
              <motion.form variants={fadeUp} onSubmit={handleSearch} className="mt-8 flex items-center gap-2 max-w-xl">
                <div className="flex-1 relative">
                  <Search className="input-icon-left text-ink-muted" />
                  <input
                    type="text"
                    placeholder="Search by city, university or property"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="lp-input input-has-icon-left !bg-white !border-line !rounded-md"
                    id="hero-search-input"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-primary whitespace-nowrap flex items-center gap-1.5 text-sm"
                  id="hero-search-btn"
                >
                  Find Rooms
                </button>
              </motion.form>

              {/* Trust Badges */}
              <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-5 mt-6 text-sm text-white/50">
                {[
                  { icon: Verified, text: "Verified listings" },
                  { icon: Headphones, text: "24/7 expert support" },
                  { icon: BadgeCheck, text: "Price guarantee" },
                ].map((badge) => {
                  const Icon = badge.icon;
                  return (
                    <span key={badge.text} className="flex items-center gap-1.5">
                      <Icon className="w-4 h-4 text-brass-light" />
                      {badge.text}
                    </span>
                  );
                })}
              </motion.div>
            </motion.div>

            {/* Right: Hero Image */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative hidden md:block"
            >
              <div className="relative rounded-lg overflow-hidden shadow-2xl border-2 border-white/10" style={{ aspectRatio: "4/3" }}>
                <img
                  src="/hero-room.png"
                  alt="Cozy student room"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&h=450&fit=crop";
                  }}
                />
                {/* Verified stamp overlay */}
                <div className="absolute top-4 left-4 verified-stamp">
                  <CheckCircle className="w-3 h-3" />
                  Verified Room
                </div>
              </div>
              {/* Floating hassle-free card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.4 }}
                className="absolute -bottom-4 -right-4 bg-paper-card rounded-lg p-4 shadow-xl border border-line"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted font-mono">Hassle-Free</p>
                <p className="text-2xl font-bold text-ink font-display mt-0.5">Living</p>
                <p className="text-xs text-ink-soft mt-1">Zero brokerage, verified rooms</p>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════ STATS BAR ═══════════ */}
      <section className="bg-felt-soft border-t border-felt-muted">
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
                <p className="text-3xl md:text-4xl font-bold text-brass-light font-display">
                  {stat.value}
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.15em] mt-1 text-white/40 font-mono">
                  {stat.sub}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ═══════════ REGIONAL SPOTLIGHT ═══════════ */}
      <section className="px-6 lg:px-8 py-12 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] mb-2 text-brass font-mono">
              Room Directory
            </p>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-ink font-display">
              Find Your Perfect College Home
            </h2>
          </div>
          <Link
            to="/listings"
            className="text-sm font-semibold flex items-center gap-1 hover:gap-2 transition-all text-stamp"
            id="view-all-properties-link"
          >
            View all rooms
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
                  <div className="h-52 animate-pulse bg-paper-warm" />
                  <div className="p-4 space-y-3">
                    <div className="h-5 rounded animate-pulse w-3/4 bg-line" />
                    <div className="h-4 rounded animate-pulse w-1/2 bg-line" />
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
                        <div className="w-full h-full flex items-center justify-center bg-paper-warm">
                          <Image className="w-10 h-10 text-ink-muted" />
                        </div>
                      )}
                      <span className="absolute bottom-3 left-3 text-xs font-bold px-3 py-1.5 rounded bg-felt text-brass-light font-mono">
                        From ₹{property.price?.toLocaleString()}/mo
                      </span>
                      {/* Verified stamp */}
                      <span className="absolute top-3 left-3 verified-stamp">
                        <CheckCircle className="w-3 h-3" />
                        Verified
                      </span>
                    </div>
                    <div className="p-4">
                      <h3 className="font-bold tracking-tight text-base text-ink">
                        {property.title}
                      </h3>
                      <p className="text-xs mt-1 flex items-center gap-1 text-ink-soft">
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
              <div className="col-span-3 text-center py-12 text-ink-soft">
                <Building2 className="w-10 h-10 text-ink-muted mb-2 mx-auto" />
                <p className="text-sm">No properties listed yet. Be the first!</p>
              </div>
            )}
        </motion.div>
      </section>

      {/* ═══════════ BOOKING STEPS ═══════════ */}
      <section className="bg-paper-warm border-t border-line">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-brass font-mono mb-3">How It Works</p>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-ink font-display">
            Booking your room is easy
          </h2>
          <p className="mt-2 max-w-xl mx-auto text-sm text-ink-soft">
            Experience a seamless journey from finding your ideal home to moving in.
          </p>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-50px" }}
            className="grid md:grid-cols-3 gap-8 mt-10"
          >
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <motion.div key={step.num} variants={fadeUp} className="flex flex-col items-center">
                  <div className="step-circle">
                    {step.num}
                  </div>
                  <h3 className="text-lg font-bold mt-3 text-ink">
                    {step.title}
                  </h3>
                  <p className="text-sm mt-2 max-w-xs text-ink-soft">
                    {step.desc}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ═══════════ WHY STUDENTS CHOOSE US ═══════════ */}
      <section className="bg-felt">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-2 gap-10 items-center">

            <motion.div
              variants={stagger}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-50px" }}
            >
              <motion.p variants={fadeUp} className="text-[10px] font-bold uppercase tracking-[0.15em] text-brass-light font-mono mb-3">
                Why StayBuddy
              </motion.p>
              <motion.h2 variants={fadeUp} className="text-2xl md:text-3xl font-bold tracking-tight text-white font-display mb-8">
                Why students choose StayBuddy
              </motion.h2>

              <div className="space-y-6">
                {features.map((f) => {
                  const Icon = f.icon;
                  return (
                    <motion.div key={f.title} variants={fadeUp} className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-lg bg-brass/15 flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5 text-brass-light" />
                      </div>
                      <div>
                        <h3 className="font-bold text-white text-base">{f.title}</h3>
                        <p className="text-sm mt-1 text-white/60">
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
              <div className="rounded-lg overflow-hidden shadow-2xl border border-white/10">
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
                className="absolute -bottom-4 -right-4 rounded-lg p-4 shadow-xl bg-paper-card border border-line"
              >
                <p className="text-3xl font-bold text-verified font-display">4.8/5</p>
                <p className="text-[10px] font-semibold uppercase tracking-wider mt-0.5 text-ink-soft font-mono">
                  Trustpilot Score
                </p>
                <div className="flex gap-0.5 mt-1">
                  {[1,2,3,4,5].map((i) => (
                    <Star key={i} className="w-3.5 h-3.5" style={{ color: i <= 4 ? "#2D7A3A" : "#D9D0C3", fill: i <= 4 ? "#2D7A3A" : "none" }} />
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════ CTA SECTION ═══════════ */}
      <section className="bg-paper border-t border-line">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-lg p-6 md:p-8 flex flex-col md:flex-row items-center gap-8 bg-paper-card border border-line"
          >
            <div className="flex-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-brass font-mono mb-2">
                Property Owners
              </p>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-ink font-display">
                Own a property near campus?
              </h2>
              <p className="mt-3 max-w-md text-sm text-ink-soft">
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
              <div className="w-48 h-60 rounded-lg flex items-center justify-center relative overflow-hidden bg-paper-warm border-2 border-dashed border-brass/40">
                <div className="text-center">
                  <Building2 className="w-10 h-10 text-brass mx-auto" />
                  <p className="text-xs font-medium mt-2 text-brass-dim font-mono">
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