import { useState } from "react";
import { SlidersHorizontal, MapPin, Bed, Wifi, WashingMachine, Dumbbell, Car, AirVent, Zap, RotateCcw } from "lucide-react";

export default function FilterSidebar({
  maxPrice,
  setMaxPrice,
  capacity,
  setCapacity,
  amenities,
  setAmenities
}) {

  const [selectedDistance, setSelectedDistance] = useState("");

  const amenityOptions = [
    { label: "High-Speed Wi-Fi", icon: Wifi },
    { label: "In-unit Laundry", icon: WashingMachine },
    { label: "On-site Gym", icon: Dumbbell },
    { label: "Parking Space", icon: Car },
    { label: "Air Conditioning", icon: AirVent },
    { label: "Power Backup", icon: Zap },
  ];

  const distanceOptions = ["Under 1 mi", "1-3 mi", "3-6 mi", "Anywhere"];

  const toggleAmenity = (a) => {
    if (amenities.includes(a)) {
      setAmenities(amenities.filter((x) => x !== a));
    } else {
      setAmenities([...amenities, a]);
    }
  };

  const clearAll = () => {
    setMaxPrice(20000);
    setCapacity("");
    setAmenities([]);
    setSelectedDistance("");
  };

  return (
    <div className="w-72 bg-white p-6 border-r border-border shrink-0 sticky top-[57px] h-[calc(100vh-57px)] overflow-y-auto hidden md:block">

      <div className="flex items-center gap-2 mb-4">
        <SlidersHorizontal className="w-4 h-4 text-primary" />
        <h2 className="text-[11px] font-semibold tracking-[0.15em] uppercase text-text-secondary">
          Refine Search
        </h2>
      </div>

      {/* PRICE RANGE */}
      <div className="mb-5">
        <p className="font-medium text-sm mb-3 text-text-primary">Price Range</p>
        <input
          type="range"
          min="1000"
          max="20000"
          step="500"
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-primary"
        />
        <div className="flex justify-between text-xs text-text-secondary mt-2">
          <span>₹1,000</span>
          <span className="text-primary font-medium">₹{maxPrice.toLocaleString()}</span>
        </div>
      </div>

      {/* DISTANCE TO CAMPUS */}
      <div className="mb-5">
        <p className="font-medium text-sm mb-3 text-text-primary flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-text-muted" />
          Distance to Campus
        </p>
        <div className="grid grid-cols-2 gap-2">
          {distanceOptions.map((d) => (
            <button
              key={d}
              onClick={() => setSelectedDistance(selectedDistance === d ? "" : d)}
              className={`text-xs px-3 py-2 rounded-[12px] border transition-all ${
                selectedDistance === d
                  ? "border-primary text-primary bg-primary/5 shadow-sm"
                  : "border-border text-text-secondary hover:border-primary hover:text-primary"
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* SHARING TYPE */}
      <div className="mb-5">
        <p className="font-medium text-sm mb-3 text-text-primary flex items-center gap-1.5">
          <Bed className="w-3.5 h-3.5 text-text-muted" />
          Sharing Type
        </p>
        <select
          value={capacity}
          onChange={(e) => setCapacity(e.target.value)}
          className="input-base w-full text-sm"
        >
          <option value="">All</option>
          <option>1 Sharing</option>
          <option>2 Sharing</option>
          <option>3 Sharing</option>
          <option>Single Room</option>
          <option>Shared Room</option>
          <option>Entire Studio</option>
        </select>
      </div>

      {/* AMENITIES */}
      <div className="mb-5">
        <p className="font-medium text-sm mb-3 text-text-primary">Amenities</p>
        <div className="space-y-2">
          {amenityOptions.map((a) => {
            const Icon = a.icon;
            return (
              <label
                key={a.label}
                className="flex items-center gap-2.5 text-sm text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={amenities.includes(a.label)}
                  onChange={() => toggleAmenity(a.label)}
                  className="accent-primary w-3.5 h-3.5 rounded"
                />
                <Icon className="w-3.5 h-3.5" />
                {a.label}
              </label>
            );
          })}
        </div>
      </div>

      {/* CLEAR ALL */}
      <button
        onClick={clearAll}
        className="w-full btn-secondary text-sm flex items-center justify-center gap-2"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        Clear All Filters
      </button>

    </div>
  );
}