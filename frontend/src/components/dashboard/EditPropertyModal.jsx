import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Upload, Loader2, Star } from "lucide-react";

export default function EditPropertyModal({ property, onClose, onSave }) {
  // Lock body scroll while modal is open
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);
  const amenityOptions = ["WiFi", "Attached Bathroom", "Power Backup", "Furnished", "AC", "Parking"];
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: property.title,
    location: property.location,
    price: property.price,
    capacity: property.capacity,
    description: property.description || "",
  });
  const [amenities, setAmenities] = useState(property.amenities || []);
  const [existingImages, setExistingImages] = useState(property.images || []);
  const [newImages, setNewImages] = useState([]);
  const [newPreviews, setNewPreviews] = useState([]);
  const [dragIndex, setDragIndex] = useState(null);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  const toggleAmenity = (amenity) => {
    if (amenities.includes(amenity)) setAmenities(amenities.filter((a) => a !== amenity));
    else setAmenities([...amenities, amenity]);
  };

  const handleFiles = (files) => {
    const fileArray = Array.from(files);
    setNewImages((prev) => [...prev, ...fileArray]);
    fileArray.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => setNewPreviews((prev) => [...prev, reader.result]);
      reader.readAsDataURL(file);
    });
  };

  const handleDropUpload = (e) => { e.preventDefault(); handleFiles(e.dataTransfer.files); };
  const removeExistingImage = (index) => setExistingImages(existingImages.filter((_, i) => i !== index));
  const removeNewImage = (index) => {
    setNewPreviews(newPreviews.filter((_, i) => i !== index));
    setNewImages(newImages.filter((_, i) => i !== index));
  };

  const handleDragStart = (index) => setDragIndex(index);
  const handleDrop = (index) => {
    if (dragIndex === null) return;
    const updated = [...existingImages];
    const [dragged] = updated.splice(dragIndex, 1);
    updated.splice(index, 0, dragged);
    setExistingImages(updated);
    setDragIndex(null);
  };
  const setCover = (index) => {
    const updated = [...existingImages];
    const [selected] = updated.splice(index, 1);
    updated.unshift(selected);
    setExistingImages(updated);
  };

  const handleSubmit = async () => {
    setLoading(true);
    const form = new FormData();
    form.append("title", formData.title);
    form.append("location", formData.location);
    form.append("price", formData.price);
    form.append("capacity", formData.capacity);
    form.append("description", formData.description);
    amenities.forEach((a) => form.append("amenities", a));
    newImages.forEach((file) => form.append("images", file));
    form.append("existingImages", JSON.stringify(existingImages));
    await onSave(form);
    setLoading(false);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-center items-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          onClick={onClose}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 8 }}
          transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
          className="relative bg-card p-6 rounded-[16px] w-[750px] max-h-[90vh] overflow-y-auto border border-border shadow-xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-text-primary tracking-tight">Edit Property</h2>
            <button onClick={onClose} className="w-8 h-8 rounded-[10px] flex items-center justify-center text-text-muted hover:bg-surface-bright hover:text-text-primary transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-5">
            {/* Title */}
            <div>
              <label className="text-[10px] uppercase tracking-wider text-text-muted block mb-1.5 font-semibold">Title</label>
              <input name="title" value={formData.title} onChange={handleChange} className="input-base w-full text-sm" placeholder="Property Title" />
            </div>

            {/* Location */}
            <div>
              <label className="text-[10px] uppercase tracking-wider text-text-muted block mb-1.5 font-semibold">Location</label>
              <input name="location" value={formData.location} onChange={handleChange} className="input-base w-full text-sm" placeholder="Location" />
            </div>

            {/* Price + Capacity */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] uppercase tracking-wider text-text-muted block mb-1.5 font-semibold">Monthly Rent</label>
                <input type="number" name="price" value={formData.price} onChange={handleChange} className="input-base w-full text-sm" />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-text-muted block mb-1.5 font-semibold">Capacity</label>
                <select name="capacity" value={formData.capacity} onChange={handleChange} className="input-base w-full text-sm">
                  <option>1 Sharing</option>
                  <option>2 Sharing</option>
                  <option>3 Sharing</option>
                </select>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="text-[10px] uppercase tracking-wider text-text-muted block mb-1.5 font-semibold">Description</label>
              <textarea name="description" value={formData.description} onChange={handleChange} className="input-base w-full text-sm resize-none" rows={3} />
            </div>

            {/* Image Drop Area */}
            <div
              onDrop={handleDropUpload}
              onDragOver={(e) => e.preventDefault()}
              className="border-2 border-dashed border-border p-8 rounded-[16px] text-center bg-surface-bright/50 hover:border-primary/50 transition-colors"
            >
              <input type="file" multiple accept="image/*" className="hidden" id="editImageUpload" onChange={(e) => handleFiles(e.target.files)} />
              <label htmlFor="editImageUpload" className="cursor-pointer block">
                <Upload className="w-8 h-8 text-text-muted mx-auto mb-2" />
                <p className="text-sm text-text-secondary">Drag & Drop Images Here or Click to Upload</p>
              </label>
            </div>

            {/* Image Grid */}
            <div className="grid grid-cols-3 gap-3">
              {existingImages.map((img, i) => (
                <div
                  key={i}
                  draggable
                  onDragStart={() => handleDragStart(i)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleDrop(i)}
                  className="relative cursor-move group rounded-[12px] overflow-hidden border border-border"
                >
                  <img src={img} className="h-24 w-full object-cover" alt="" />
                  {i === 0 && (
                    <span className="absolute top-1.5 left-1.5 bg-primary text-white text-[10px] px-2 py-0.5 rounded-md font-semibold flex items-center gap-1">
                      <Star className="w-2.5 h-2.5" /> Cover
                    </span>
                  )}
                  <div className="absolute bottom-1.5 left-1.5 flex gap-1">
                    {i !== 0 && (
                      <button onClick={() => setCover(i)} className="text-[10px] bg-white/90 text-text-secondary px-2 py-0.5 rounded-md border border-border font-medium">
                        Set Cover
                      </button>
                    )}
                  </div>
                  <button onClick={() => removeExistingImage(i)} className="absolute top-1.5 right-1.5 bg-black/50 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                    ×
                  </button>
                </div>
              ))}
              {newPreviews.map((img, i) => (
                <div key={`new-${i}`} className="relative group rounded-[12px] overflow-hidden border border-border">
                  <img src={img} className="h-24 w-full object-cover" alt="" />
                  <button onClick={() => removeNewImage(i)} className="absolute top-1.5 right-1.5 bg-black/50 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                    ×
                  </button>
                </div>
              ))}
            </div>

            {/* Amenities */}
            <div>
              <label className="text-[10px] uppercase tracking-wider text-text-muted block mb-2 font-semibold">Amenities</label>
              <div className="flex flex-wrap gap-2">
                {amenityOptions.map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => toggleAmenity(a)}
                    className={`px-3 py-1.5 rounded-[10px] border text-sm transition-colors ${
                      amenities.includes(a)
                        ? "bg-primary/10 text-primary border-primary/20"
                        : "text-text-secondary border-border hover:border-primary/50"
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-2">
              <button onClick={onClose} className="btn-secondary text-sm">Cancel</button>
              <button onClick={handleSubmit} disabled={loading} className="btn-primary text-sm flex items-center gap-2">
                {loading ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</>
                ) : (
                  "Save Changes"
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}