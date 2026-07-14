import { useState } from "react";
import { motion } from "framer-motion";
import { useCommunity, generateId, type Artisan } from "@/context/CommunityContext";
import { toast } from "sonner";
import { Toolbox, Star, MapPin, Phone, Plus, MagnifyingGlass, ChatCircle } from "@phosphor-icons/react";

const categories = ["All", "Plumber", "Electrician", "Carpenter", "Painter", "Mechanic", "Cleaner", "Tailor", "Chef", "Other"];

export default function Artisans() {
  const { state, dispatch } = useCommunity();
  const { artisans, user } = state;
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", trade: "", phone: "", location: "", description: "", rate: "" });

  const filtered = (artisans || []).filter((a) => {
    if (category !== "All" && a.trade !== category) return false;
    if (search && !a.name.toLowerCase().includes(search.toLowerCase()) && !a.trade.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleRegister = () => {
    if (!user) { toast.error("Sign in to register as an artisan"); return; }
    if (!form.name.trim() || !form.trade.trim()) { toast.error("Name and trade are required"); return; }
    const artisan: Artisan = {
      id: generateId(),
      userId: user.id,
      name: form.name,
      trade: form.trade,
      phone: form.phone || user.phone,
      location: form.location || user.neighborhood,
      description: form.description,
      rating: 0,
      reviews: 0,
      rate: form.rate || "Negotiable",
      available: true,
      image: "",
    };
    dispatch({ type: "ADD_ARTISAN", payload: artisan });
    setForm({ name: "", trade: "", phone: "", location: "", description: "", rate: "" });
    setShowForm(false);
    toast.success("Registered as an artisan!");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Artisans</h1>
          <p className="text-muted-foreground text-sm">Find skilled workers near you</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-primary text-primary-foreground px-4 py-2.5 rounded-xl font-medium text-sm hover:opacity-90 flex items-center gap-2 shadow-lg shadow-primary/25"
        >
          <Plus size={16} weight="bold" /> Register
        </button>
      </div>

      <div className="space-y-3">
        <div className="relative">
          <MagnifyingGlass size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search artisans..."
            className="w-full bg-card border border-border rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`shrink-0 px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${
                category === c ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-card border border-border rounded-2xl p-5 space-y-3">
          <input placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full bg-muted/50 border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          <select value={form.trade} onChange={(e) => setForm({ ...form, trade: e.target.value })} className="w-full bg-muted/50 border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
            <option value="">Select trade</option>
            {categories.filter((c) => c !== "All").map((c) => (<option key={c} value={c}>{c}</option>))}
          </select>
          <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full bg-muted/50 border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          <input placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full bg-muted/50 border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          <textarea placeholder="Description of services" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className="w-full bg-muted/50 border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
          <input placeholder="Rate (e.g. ₦5,000/hr)" value={form.rate} onChange={(e) => setForm({ ...form, rate: e.target.value })} className="w-full bg-muted/50 border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          <button onClick={handleRegister} className="w-full bg-primary text-primary-foreground py-2.5 rounded-xl font-medium text-sm hover:opacity-90">Register as Artisan</button>
        </motion.div>
      )}

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Toolbox size={48} className="mx-auto mb-4 opacity-30" />
          <p className="font-medium">No artisans found</p>
          <p className="text-sm">Register your services today!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filtered.map((a, i) => (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-card border border-border rounded-2xl p-4 hover:shadow-md transition-all"
            >
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center text-primary font-bold shrink-0">
                  {a.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-sm">{a.name}</h3>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${a.available ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"}`}>
                      {a.available ? "Available" : "Busy"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                    <Toolbox size={12} /> {a.trade}
                  </p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><MapPin size={12} /> {a.location}</span>
                    {a.rating > 0 && <span className="flex items-center gap-1"><Star size={12} className="text-warning" weight="fill" /> {a.rating.toFixed(1)}</span>}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-3">
                <a href={`tel:${a.phone}`} className="flex-1 bg-primary text-primary-foreground py-2 rounded-lg text-xs font-medium hover:opacity-90 flex items-center justify-center gap-1">
                  <Phone size={14} /> Call
                </a>
                <button className="flex-1 border border-border py-2 rounded-lg text-xs font-medium hover:bg-muted transition-all flex items-center justify-center gap-1">
                  <ChatCircle size={14} /> Message
                </button>
              </div>
              {a.rate && <p className="text-xs text-muted-foreground mt-2">{a.rate} · {a.reviews} reviews</p>}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}