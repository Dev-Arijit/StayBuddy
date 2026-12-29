import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import PropertyCard from "../components/PropertyCard";
import FilterSidebar from "../components/FilterSidebar";
import API from "../services/api";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, SearchX, ChevronLeft, ChevronRight, Sparkles, Loader2, Zap } from "lucide-react";

export default function Listings() {
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get("q") || "";

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [maxPrice, setMaxPrice] = useState(20000);
  const [search, setSearch] = useState(initialSearch);
  const [sortOrder, setSortOrder] = useState("");
  const [capacity, setCapacity] = useState("");
  const [amenities, setAmenities] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const perPage = 8;

  // AI Search state
  const [aiMode, setAiMode] = useState(false);
  const [aiQuery, setAiQuery] = useState("");
  const [aiFilters, setAiFilters] = useState(null);
  const [aiSearching, setAiSearching] = useState(false);

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("location", search);
      if (capacity) params.set("capacity", capacity);
      if (amenities.length > 0) params.set("amenities", amenities.join(","));
      params.set("maxPrice", maxPrice);

      const res = await API.get("/properties?" + params.toString());
      if (res.data.success) {
        let data = res.data.data;
        if (sortOrder === "low") data = [...data].sort((a, b) => a.price - b.price);
        if (sortOrder === "high") data = [...data].sort((a, b) => b.price - a.price);
        setProperties(data);
        setCurrentPage(1);
      }
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  }, [search, capacity, amenities, maxPrice, sortOrder]);

  useEffect(() => {
    if (!aiMode) {
      const timer = setTimeout(fetchProperties, 300);
      return () => clearTimeout(timer);
    }
  }, [fetchProperties, aiMode]);

  const handleAiSearch = async (e) => {
    if (e) e.preventDefault();
    if (!aiQuery.trim()) return;

    setAiSearching(true);
    setAiFilters(null);
    setLoading(true);

    try {
      const res = await API.post("/ai/search", { query: aiQuery });
      if (res.data.success) {
        let data = res.data.data.properties;
        if (sortOrder === "low") data = [...data].sort((a, b) => a.price - b.price);
        if (sortOrder === "high") data = [...data].sort((a, b) => b.price - a.price);
        setProperties(data);
        setAiFilters(res.data.data.filters);
        setCurrentPage(1);
      }
    } catch (err) {
      console.error(err);
    }
    setAiSearching(false);
    setLoading(false);
  };

  const toggleAiMode = () => {
    setAiMode((prev) => {
      if (prev) {
        // Switching back to normal — clear AI state and refetch
        setAiFilters(null);
        setAiQuery("");
        return false;
      }
      return true;
    });
  };

  const clearAiSearch = () => {
    setAiQuery("");
    setAiFilters(null);
    setAiMode(false);
  };

  const totalPages = Math.ceil(properties.length / perPage);
  const paginated = properties.slice((currentPage - 1) * perPage, currentPage * perPage);

  const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
  const fadeUp = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

  // Human-readable filter labels
  const filterLabels = [];
  if (aiFilters) {
    if (aiFilters.location) filterLabels.push({ key: "Location", value: aiFilters.location });
    if (aiFilters.minPrice) filterLabels.push({ key: "Min Price", value: "₹" + Number(aiFilters.minPrice).toLocaleString() });
    if (aiFilters.maxPrice) filterLabels.push({ key: "Max Price", value: "₹" + Number(aiFilters.maxPrice).toLocaleString() });
    if (aiFilters.capacity) filterLabels.push({ key: "Type", value: aiFilters.capacity });
    if (aiFilters.type) filterLabels.push({ key: "Property", value: aiFilters.type });
    if (aiFilters.amenities && aiFilters.amenities.length > 0) {
      aiFilters.amenities.forEach((a) => filterLabels.push({ key: "Amenity", value: a }));
    }
  }

  return (
    <div className="flex min-h-screen">

      <FilterSidebar
        maxPrice={maxPrice}
        setMaxPrice={setMaxPrice}
        capacity={capacity}
        setCapacity={setCapacity}
        amenities={amenities}
        setAmenities={setAmenities}
      />

      <div className="flex-1 p-5 md:p-6 w-full">

        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-5 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-ink tracking-tight font-display">
              Available Rooms
            </h1>
            <p className="text-sm text-ink-soft mt-1">
              {loading ? "Loading..." : "Showing " + properties.length + " results"}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* AI Search Toggle + Search Bar */}
            {aiMode ? (
              <form onSubmit={handleAiSearch} className="flex items-center gap-2">
                <div className="flex items-center gap-2 bg-gradient-to-r from-indigo-50 to-violet-50 border border-indigo-200/60 rounded-md px-3">
                  <Sparkles className="w-4 h-4 text-indigo-500" />
                  <input
                    type="text"
                    placeholder="Find me a room near campus under ₹5000 with WiFi..."
                    className="bg-transparent text-ink p-2 w-72 focus:outline-none text-sm placeholder:text-indigo-400/70"
                    value={aiQuery}
                    onChange={(e) => setAiQuery(e.target.value)}
                    autoFocus
                  />
                  {aiQuery && (
                    <button type="button" onClick={() => setAiQuery("")} className="text-indigo-400 hover:text-indigo-600">
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={!aiQuery.trim() || aiSearching}
                  className="px-3 py-2 rounded-md bg-gradient-to-r from-indigo-500 to-violet-600 text-white text-sm font-medium hover:shadow-md hover:shadow-indigo-500/25 disabled:opacity-40 transition-all flex items-center gap-1.5"
                >
                  {aiSearching ? (
                    <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Searching...</>
                  ) : (
                    <><Zap className="w-3.5 h-3.5" /> Search</>
                  )}
                </button>
                <button
                  type="button"
                  onClick={clearAiSearch}
                  className="px-2.5 py-2 rounded-md border border-line text-ink-soft text-sm hover:border-red-300 hover:text-red-500 transition-colors"
                  title="Switch to normal search"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 bg-white border border-line rounded-md px-3">
                  <Search className="w-4 h-4 text-ink-muted" />
                  <input
                    type="text"
                    placeholder="Search rooms..."
                    className="bg-transparent text-ink p-2 w-44 focus:outline-none text-sm placeholder:text-ink-muted"
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); }}
                  />
                  {search && (
                    <button onClick={() => setSearch("")} className="text-ink-muted hover:text-ink">
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                {/* AI Search toggle button */}
                <button
                  onClick={toggleAiMode}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium transition-all bg-gradient-to-r from-indigo-50 to-violet-50 text-indigo-600 border border-indigo-200/50 hover:border-indigo-300 hover:shadow-sm hover:shadow-indigo-500/10"
                  title="Search with AI"
                >
                  <Sparkles className="w-4 h-4" />
                  <span className="hidden lg:inline">AI Search</span>
                </button>
              </div>
            )}

            {/* Sort */}
            <div className="flex items-center gap-2 text-sm text-ink-soft">
              <span className="hidden lg:inline">Sort by:</span>
              <select
                className="input-base text-sm py-2"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              >
                <option value="">Default</option>
                <option value="low">Lowest Price</option>
                <option value="high">Highest Price</option>
              </select>
            </div>
          </div>
        </div>

        {/* AI Filter Chips */}
        <AnimatePresence>
          {aiFilters && filterLabels.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4 flex flex-wrap items-center gap-2"
            >
              <span className="text-xs font-medium text-indigo-600 flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> AI understood:
              </span>
              {filterLabels.map((f, i) => (
                <span
                  key={i}
                  className="text-xs px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-200/50 font-medium"
                >
                  {f.key}: {f.value}
                </span>
              ))}
              <span className="text-xs text-ink-soft ml-1">
                — {properties.length} result{properties.length !== 1 ? "s" : ""} found
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* GRID */}
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
        >
          {loading ? (
            Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white rounded-lg border border-line overflow-hidden">
                <div className="h-52 skeleton" />
                <div className="p-4 space-y-3">
                  <div className="h-5 skeleton w-3/4 rounded-lg" />
                  <div className="h-4 skeleton w-1/2 rounded-lg" />
                  <div className="h-8 skeleton w-full mt-4 rounded-lg" />
                </div>
              </div>
            ))
          ) : paginated.length === 0 ? (
            <div className="col-span-full py-16 text-center">
              <SearchX className="w-12 h-12 text-ink-muted mb-3 mx-auto" />
              <h3 className="text-lg font-medium text-ink mb-1">No matches found</h3>
              <p className="text-ink-soft text-sm">
                {aiMode
                  ? "Try rephrasing your query or switch back to standard search."
                  : "Try adjusting your search or filters."}
              </p>
              {aiMode && (
                <button
                  onClick={clearAiSearch}
                  className="mt-3 text-sm text-indigo-600 hover:text-indigo-700 font-medium underline underline-offset-2"
                >
                  Switch to standard search
                </button>
              )}
            </div>
          ) : (
            paginated.map((property) => (
              <motion.div key={property._id} variants={fadeUp}>
                <PropertyCard property={property} />
              </motion.div>
            ))
          )}
        </motion.div>

        {/* PAGINATION */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-6">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="w-9 h-9 rounded-md border border-line text-ink-soft hover:border-brass hover:text-stamp transition-colors disabled:opacity-30 flex items-center justify-center"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: Math.min(totalPages, 5) }).map((_, i) => {
              const page = i + 1;
              return (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={"w-9 h-9 rounded-md text-sm font-medium transition-colors " + (
                    currentPage === page
                      ? "bg-stamp text-white"
                      : "border border-line text-ink-soft hover:border-brass hover:text-stamp"
                  )}
                >
                  {page}
                </button>
              );
            })}

            {totalPages > 5 && (
              <>
                <span className="text-ink-muted">…</span>
                <button
                  onClick={() => setCurrentPage(totalPages)}
                  className="w-9 h-9 rounded-md text-sm font-medium border border-line text-ink-soft hover:border-brass hover:text-stamp transition-colors"
                >
                  {totalPages}
                </button>
              </>
            )}

            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="w-9 h-9 rounded-md border border-line text-ink-soft hover:border-brass hover:text-stamp transition-colors disabled:opacity-30 flex items-center justify-center"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

      </div>
    </div>
  );
}