import { useEffect, useState } from "react";
import PropertyCard from "../PropertyCard";
import ConfirmModal from "./ConfirmModal";
import EditPropertyModal from "./EditPropertyModal";
import API from "../../services/api";
import { useToast } from "../../context/ToastContext";
import EmptyState from "../ui/EmptyState";
import Card from "../ui/Card";
import { CardSkeleton } from "../ui/Skeleton";
import { Plus, Building2, Eye, Phone, Wallet, Edit3, Trash2 } from "lucide-react";
import { motion } from "framer-motion";

export default function OwnerProperties({ onAddProperty }) {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [editingProperty, setEditingProperty] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const toast = useToast();

  const fetchProperties = async () => {
    try {
      const res = await API.get("/properties/owner/me");
      if (res.data.success) setProperties(res.data.data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => { fetchProperties(); }, []);

  const confirmDelete = async () => {
    try {
      const res = await API.delete(`/properties/${deleteId}`);
      if (res.data.success) {
        setProperties((prev) => prev.filter((p) => p._id !== deleteId));
        toast.success("Property deleted successfully");
      }
    } catch {
      toast.error("Failed to delete property");
    }
    setDeleteId(null);
  };

  const toggleAvailability = async (propertyId) => {
    setTogglingId(propertyId);
    try {
      const res = await API.patch(`/properties/${propertyId}/availability`);
      if (res.data.success) {
        setProperties((prev) =>
          prev.map((p) =>
            p._id === propertyId ? { ...p, available: res.data.data.available } : p
          )
        );
        toast.success(`Property marked as ${res.data.data.available ? "available" : "unavailable"}`);
      }
    } catch {
      toast.error("Failed to toggle availability");
    }
    setTogglingId(null);
  };

  const saveEdit = async (formData) => {
    try {
      const res = await API.put(`/properties/${editingProperty._id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (res.data.success) {
        setProperties((prev) =>
          prev.map((p) => (p._id === editingProperty._id ? res.data.data : p))
        );
        setEditingProperty(null);
        toast.success("Property updated successfully");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update property");
    }
  };

  const totalRevenue = properties.reduce((s, p) => s + (p.price || 0), 0);
  const totalViews = properties.reduce((s, p) => s + (p.views || 0), 0);
  const availableCount = properties.filter((p) => p.available).length;

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-20 skeleton rounded-[16px]" />)}
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => <div key={i} className="h-32 skeleton rounded-[16px]" />)}
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">Managed Properties</h1>
          <p className="text-sm text-text-secondary mt-1">
            {properties.length} {properties.length === 1 ? "listing" : "listings"} · {availableCount} available
          </p>
        </div>
        {onAddProperty && (
          <button onClick={onAddProperty} className="btn-primary text-xs flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            Add New Property
          </button>
        )}
      </div>

      {/* Mini Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
        {[
          { label: "Total Listings", value: properties.length, icon: Building2 },
          { label: "Available", value: availableCount, icon: Building2, color: "text-success" },
          { label: "Total Views", value: totalViews, icon: Eye },
          { label: "Listed Revenue", value: `₹${totalRevenue.toLocaleString()}`, icon: Wallet, color: "text-primary" },
        ].map((s) => (
          <Card key={s.label} padding="p-4" hover={false} animate={false}>
            <p className="text-[10px] font-semibold tracking-[0.12em] text-text-muted uppercase">{s.label}</p>
            <p className={`text-xl font-bold ${s.color || 'text-text-primary'} mt-1`}>{s.value}</p>
          </Card>
        ))}
      </div>

      {/* Property List */}
      {properties.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No properties yet"
          description="Start by adding your first property."
          actionLabel="Add Property"
          onAction={onAddProperty}
        />
      ) : (
        <div className="space-y-4">
          {properties.map((p, i) => (
            <motion.div
              key={p._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.35 }}
              className="bg-card rounded-[16px] border border-border p-4 flex flex-col md:flex-row gap-4 hover:border-primary/20 transition-colors"
            >
              <img
                src={p.images?.[0] || "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=200&h=150&fit=crop"}
                alt={p.title}
                className="w-full md:w-40 h-28 object-cover rounded-[12px] shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <div>
                    <h3 className="font-semibold text-text-primary">{p.title}</h3>
                    <p className="text-xs text-text-secondary mt-0.5">{p.location}</p>
                  </div>
                  <span className="text-primary font-bold text-sm">₹{p.price?.toLocaleString()}/mo</span>
                </div>
                <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-text-secondary">
                  <span className="flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" /> {p.views || 0} views
                  </span>
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" /> {p.contactClicks || 0} contacts
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-3">
                  <button
                    onClick={() => toggleAvailability(p._id)}
                    disabled={togglingId === p._id}
                    className={`text-xs px-3 py-1.5 rounded-[10px] border font-medium transition-colors ${
                      p.available
                        ? "bg-success/10 text-success border-success/20 hover:bg-danger/10 hover:text-danger hover:border-danger/20"
                        : "bg-danger/10 text-danger border-danger/20 hover:bg-success/10 hover:text-success hover:border-success/20"
                    }`}
                  >
                    {togglingId === p._id ? "..." : p.available ? "✓ Available" : "× Unavailable"}
                  </button>
                  <button
                    onClick={() => setEditingProperty(p)}
                    className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1"
                  >
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                  <button
                    onClick={() => setDeleteId(p._id)}
                    className="text-xs py-1.5 px-3 rounded-[10px] border border-danger/20 text-danger bg-danger/5 hover:bg-danger/10 transition-colors flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" /> Delete
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Modals */}
      {deleteId && (
        <ConfirmModal
          title="Delete Property"
          message="Are you sure you want to delete this property? This action cannot be undone and all associated bookings will be affected."
          onConfirm={confirmDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}

      {editingProperty && (
        <EditPropertyModal
          property={editingProperty}
          onClose={() => setEditingProperty(null)}
          onSave={saveEdit}
        />
      )}
    </div>
  );
}