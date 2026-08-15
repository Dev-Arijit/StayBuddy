import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import API from "../../services/api";
import { motion } from "framer-motion";
import {
  Building2, MapPin, IndianRupee, Upload, Send, X, Plus,
  Wifi, AirVent, WashingMachine, Bike, CookingPot, PawPrint, Zap, Car,
  ShieldCheck, Image, Loader2,
} from "lucide-react";

const amenityOptions = [
  { label: "High-Speed WiFi", icon: Wifi },
  { label: "Air Conditioning", icon: AirVent },
  { label: "In-unit Laundry", icon: WashingMachine },
  { label: "Bike Storage", icon: Bike },
  { label: "Full Kitchen", icon: CookingPot },
  { label: "Pet Friendly", icon: PawPrint },
  { label: "Power Backup", icon: Zap },
  { label: "Parking", icon: Car },
];

export default function AddPropertyForm({ onSuccess }) {
  const { user } = useAuth();
  const toast = useToast();

  const [formData, setFormData] = useState({
    title: "", location: "", price: "", capacity: "1 Sharing", description: "",
  });
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!user || user.role !== "owner") {
    return <div className="p-10 text-danger font-medium">Access Denied</div>;
  }

  const handleFiles = (files) => {
    const fileArray = Array.from(files);
    setImageFiles((prev) => [...prev, ...fileArray]);
    fileArray.forEach((file) => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onloadend = () => setImagePreviews((prev) => [...prev, reader.result]);
      reader.readAsDataURL(file);
    });
  };

  const handleDrop = (e) => { e.preventDefault(); setIsDragging(false); handleFiles(e.dataTransfer.files); };
  const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = () => setIsDragging(false);
  const removeImage = (index) => {
    setImagePreviews(imagePreviews.filter((_, i) => i !== index));
    setImageFiles(imageFiles.filter((_, i) => i !== index));
  };

  const toggleAmenity = (amenity) => {
    if (selectedAmenities.includes(amenity)) {
      setSelectedAmenities(selectedAmenities.filter((a) => a !== amenity));
    } else {
      setSelectedAmenities([...selectedAmenities, amenity]);
    }
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = new FormData();
    form.append("title", formData.title);
    form.append("location", formData.location);
    form.append("price", formData.price);
    form.append("capacity", formData.capacity);
    form.append("description", formData.description);
    selectedAmenities.forEach((a) => form.append("amenities", a));
    imageFiles.forEach((file) => form.append("images", file));
    try {
      setLoading(true);
      const res = await API.post("/properties", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setLoading(false);
      if (res.data.success) {
        toast.success("Property listed successfully!");
        setFormData({ title: "", location: "", price: "", capacity: "1 Sharing", description: "" });
        setSelectedAmenities([]); setImageFiles([]); setImagePreviews([]);
        if (onSuccess) onSuccess();
      }
    } catch (err) {
      console.error(err);
      setLoading(false);
      toast.error(err.response?.data?.message || "Failed to add property");
    }
  };

  const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
  const fadeItem = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="grid grid-cols-1 lg:grid-cols-5 gap-8">
      {/* FORM */}
      <motion.div variants={fadeItem} className="lg:col-span-3">
        <h1 className="text-2xl font-bold text-text-primary tracking-tight mb-1">List Your Space</h1>
        <p className="text-sm text-text-secondary mb-8">Fill out the details to reach thousands of students searching for their next home.</p>

        <form onSubmit={handleSubmit} className="space-y-8">

          {/* Property Details */}
          <motion.div variants={fadeItem}>
            <h2 className="text-xs font-semibold uppercase tracking-[0.15em] text-text-secondary flex items-center gap-2 mb-4">
              <Building2 className="w-4 h-4 text-primary" />
              Property Details
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] uppercase tracking-wider text-text-muted block mb-1.5">Listing Title</label>
                <input name="title" value={formData.title} onChange={handleChange} placeholder="Modern Loft near Campus" className="input-base w-full text-sm" required />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-text-muted block mb-1.5">Property Type</label>
                <select name="capacity" value={formData.capacity} onChange={handleChange} className="input-base w-full text-sm">
                  <option>1 Sharing</option>
                  <option>2 Sharing</option>
                  <option>3 Sharing</option>
                </select>
              </div>
            </div>
            <div className="mt-4">
              <label className="text-[10px] uppercase tracking-wider text-text-muted block mb-1.5">Address</label>
              <input name="location" value={formData.location} onChange={handleChange} placeholder="123 Academic Way, University District" className="input-base w-full text-sm" required />
            </div>
          </motion.div>

          {/* Amenities */}
          <motion.div variants={fadeItem}>
            <h2 className="text-xs font-semibold uppercase tracking-[0.15em] text-text-secondary flex items-center gap-2 mb-4">
              <ShieldCheck className="w-4 h-4 text-primary" />
              Amenities
            </h2>
            <div className="flex flex-wrap gap-2">
              {amenityOptions.map((a) => {
                const Icon = a.icon;
                return (
                  <button
                    key={a.label}
                    type="button"
                    onClick={() => toggleAmenity(a.label)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-[12px] border text-sm transition-all ${
                      selectedAmenities.includes(a.label)
                        ? "bg-primary/15 text-primary border-primary/30 shadow-sm"
                        : "text-text-secondary border-border hover:border-primary/50"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {a.label}
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* Price & Lease */}
          <motion.div variants={fadeItem}>
            <h2 className="text-xs font-semibold uppercase tracking-[0.15em] text-text-secondary flex items-center gap-2 mb-4">
              <IndianRupee className="w-4 h-4 text-primary" />
              Price & Lease Terms
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-[10px] uppercase tracking-wider text-text-muted block mb-1.5">Monthly Rent (₹)</label>
                <input name="price" type="number" value={formData.price} onChange={handleChange} placeholder="5000" className="input-base w-full text-sm" required />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-text-muted block mb-1.5">Security Deposit (₹)</label>
                <input type="number" placeholder="5000" className="input-base w-full text-sm" />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-text-muted block mb-1.5">Lease Length</label>
                <select className="input-base w-full text-sm">
                  <option>6 Months</option>
                  <option>12 Months</option>
                </select>
              </div>
            </div>
          </motion.div>

          {/* Description */}
          <motion.div variants={fadeItem}>
            <label className="text-[10px] uppercase tracking-wider text-text-muted block mb-1.5">Description</label>
            <textarea name="description" value={formData.description} onChange={handleChange} rows={3} placeholder="Describe your space..." className="input-base w-full text-sm resize-none" />
          </motion.div>

          {/* Photo Upload */}
          <motion.div variants={fadeItem}>
            <h2 className="text-xs font-semibold uppercase tracking-[0.15em] text-text-secondary flex items-center gap-2 mb-4">
              <Image className="w-4 h-4 text-primary" />
              Photo Upload
            </h2>
            <div
              onDrop={handleDrop} onDragOver={handleDragOver} onDragLeave={handleDragLeave}
              className={`border-2 border-dashed rounded-[16px] p-8 text-center transition cursor-pointer ${
                isDragging ? "border-primary bg-primary/5" : "border-border"
              }`}
            >
              <input type="file" multiple accept="image/*" onChange={(e) => handleFiles(e.target.files)} className="hidden" id="imageUpload" />
              <label htmlFor="imageUpload" className="cursor-pointer block">
                <Upload className="w-8 h-8 text-text-muted mb-2 mx-auto" />
                <p className="text-sm text-text-secondary">Main Photo — Drop or click to upload</p>
              </label>
            </div>

            {imagePreviews.length > 0 && (
              <div className="grid grid-cols-4 gap-3 mt-4">
                {imagePreviews.map((img, index) => (
                  <div key={index} className="relative group rounded-[12px] overflow-hidden border border-border">
                    <img src={img} alt="preview" className="h-24 w-full object-cover" />
                    {index === 0 && (
                      <span className="absolute top-1 left-1 bg-primary text-white text-[10px] px-1.5 py-0.5 rounded-md font-medium">Cover</span>
                    )}
                    <button
                      type="button" onClick={() => removeImage(index)}
                      className="absolute top-1 right-1 bg-black/60 text-white w-5 h-5 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                {imagePreviews.length < 4 && (
                  <label htmlFor="imageUpload" className="h-24 border-2 border-dashed border-border rounded-[12px] flex items-center justify-center cursor-pointer hover:border-primary transition-colors">
                    <Plus className="w-6 h-6 text-text-muted" />
                  </label>
                )}
              </div>
            )}
          </motion.div>

          <motion.button
            variants={fadeItem}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-3.5 text-sm font-semibold uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</>
            ) : (
              <>Publish Listing <Send className="w-4 h-4" /></>
            )}
          </motion.button>
        </form>
      </motion.div>

      {/* LIVE PREVIEW */}
      <motion.div variants={fadeItem} className="lg:col-span-2">
        <div className="sticky top-24">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs text-text-muted uppercase tracking-wider font-medium">Live Preview</p>
          </div>
          <div className="bg-card rounded-[16px] border border-border overflow-hidden shadow-sm">
            <div className="h-48 bg-surface-hover relative">
              {imagePreviews[0] ? (
                <img src={imagePreviews[0]} alt="preview" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Image className="w-10 h-10 text-text-muted" />
                </div>
              )}
              {formData.price && (
                <span className="absolute top-3 right-3 bg-primary text-white text-xs font-bold px-3 py-1.5 rounded-[12px]">
                  ₹{Number(formData.price).toLocaleString()}/mo
                </span>
              )}
            </div>
            <div className="p-4">
              <div className="flex gap-2 mb-2">
                <span className="bg-emerald-50 text-emerald-700 text-[9px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md border border-emerald-200">Verified Owner</span>
              </div>
              <h3 className="font-semibold text-text-primary tracking-tight">
                {formData.title || "Modern Loft near Campus"}
              </h3>
              <p className="text-xs text-text-secondary mt-1 flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {formData.location || "123 Academic Way, University District"}
              </p>
              <div className="grid grid-cols-3 gap-3 mt-4 pt-3 border-t border-border">
                {[
                  { label: "Bedrooms", value: formData.capacity?.charAt(0) || "1" },
                  { label: "Bathrooms", value: "Shared" },
                  { label: "Sq Ft", value: "340" },
                ].map((spec) => (
                  <div key={spec.label} className="text-center">
                    <p className="text-[10px] uppercase tracking-wider text-text-muted">{spec.label}</p>
                    <p className="text-sm font-semibold text-text-primary">{spec.value}</p>
                  </div>
                ))}
              </div>
              {selectedAmenities.length > 0 && (
                <div className="mt-3 pt-3 border-t border-border">
                  <p className="text-[10px] uppercase tracking-wider text-text-muted mb-2">Top Amenities</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedAmenities.slice(0, 3).map((a) => (
                      <span key={a} className="text-[10px] text-text-secondary flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3 text-emerald-500" />{a}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <button className="btn-secondary w-full mt-4 text-xs uppercase tracking-wider font-semibold">
                Request to Book
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
