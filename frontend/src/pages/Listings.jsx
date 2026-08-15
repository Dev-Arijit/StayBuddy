import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import PropertyCard from "../components/PropertyCard";
import FilterSidebar from "../components/FilterSidebar";
import API from "../services/api";
import { motion } from "framer-motion";
import { Search, X, SearchX, ChevronLeft, ChevronRight, Image } from "lucide-react";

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

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("location", search);
      if (capacity) params.set("capacity", capacity);
      if (amenities.length > 0) params.set("amenities", amenities.join(","));
      params.set("maxPrice", maxPrice);

      const res = await API.get(`/properties?${params.toString()}`);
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
    const timer = setTimeout(fetchProperties, 300);
    return () => clearTimeout(timer);
  }, [fetchProperties]);

  const totalPages = Math.ceil(properties.length / perPage);
  const paginated = properties.slice((currentPage - 1) * perPage, currentPage * perPage);

  const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
  const fadeUp = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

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
            <h1 className="text-2xl font-bold text-text-primary tracking-tight">
              Available Rooms
            </h1>
            <p className="text-sm text-text-secondary mt-1">
              {loading ? "Loading..." : `Showing ${properties.length} results`}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="flex items-center gap-2 bg-white border border-border rounded-[12px] px-3">
              <Search className="w-4 h-4 text-text-muted" />
              <input
                type="text"
                placeholder="Search rooms..."
                className="bg-transparent text-text-primary p-2 w-44 focus:outline-none text-sm placeholder:text-text-muted"
                value={search}
                onChange={(e) => { setSearch(e.target.value); }}
              />
              {search && (
                <button onClick={() => setSearch("")} className="text-text-muted hover:text-text-primary">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Sort */}
            <div className="flex items-center gap-2 text-sm text-text-secondary">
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

        {/* GRID */}
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
        >
          {loading ? (
            Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white rounded-[16px] border border-border overflow-hidden">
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
              <SearchX className="w-12 h-12 text-text-muted mb-3 mx-auto" />
              <h3 className="text-lg font-medium text-text-primary mb-1">No matches found</h3>
              <p className="text-text-secondary text-sm">Try adjusting your search or filters.</p>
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
              className="w-9 h-9 rounded-[12px] border border-border text-text-secondary hover:border-primary hover:text-primary transition-colors disabled:opacity-30 flex items-center justify-center"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: Math.min(totalPages, 5) }).map((_, i) => {
              const page = i + 1;
              return (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-9 h-9 rounded-[12px] text-sm font-medium transition-colors ${
                    currentPage === page
                      ? "bg-primary text-white"
                      : "border border-border text-text-secondary hover:border-primary hover:text-primary"
                  }`}
                >
                  {page}
                </button>
              );
            })}

            {totalPages > 5 && (
              <>
                <span className="text-text-muted">…</span>
                <button
                  onClick={() => setCurrentPage(totalPages)}
                  className="w-9 h-9 rounded-[12px] text-sm font-medium border border-border text-text-secondary hover:border-primary hover:text-primary transition-colors"
                >
                  {totalPages}
                </button>
              </>
            )}

            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="w-9 h-9 rounded-[12px] border border-border text-text-secondary hover:border-primary hover:text-primary transition-colors disabled:opacity-30 flex items-center justify-center"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

      </div>
    </div>
  );
}