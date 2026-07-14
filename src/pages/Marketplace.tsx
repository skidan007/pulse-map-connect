import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useCommunity, generateId, type Listing } from "@/context/CommunityContext";
import { toast } from "sonner";
import { Plus, MagnifyingGlass, Tag, MapPin, Heart, ChatCircle } from "@phosphor-icons/react";

const categories = ["All", "Electronics", "Furniture", "Clothing", "Food", "Services", "Housing", "Vehicles", "Other"];

export default function Marketplace() {
  const navigate = useNavigate();
  const { state, dispatch } = useCommunity();
  const { marketplaceItems: listings, user } = state;
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", price: "", category: "Other", location: "", image: "" });

  const filtered = listings.filter((l) => {
    if (category !== "All" && l.category !== category) return false;
    if (search && !l.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleCreateListing = () => {
    if (!user) { toast.error("Sign in to create a listing"); return; }
    if (!form.title.trim() || !form.price.trim()) {
      toast.error("Title and price are required"); return;
    }
    const listing: MarketplaceItem = {
      id: generateId(),
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      title: form.title,
      description: form.description,
      price: parseFloat(form.price),
      category: form.category,
      location: form.location || user.neighborhood,
      images: form.image ? [form.image] : [],
      timestamp: new Date().toISOString(),
      status: "active",
    };
    dispatch({ type: "ADD_LISTING", payload: listing });
    setForm({ title: "", description: "", price: "", category: "Other", location: "", image: "" });
    setShowForm(false);
    toast.success("Listing created!");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Marketplace</h1>
          <p className="text-muted-foreground text-sm">Buy & sell in your neighborhood</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-primary text-primary-foreground px-4 py-2.5 rounded-xl font-medium text-sm hover:opacity-90 flex items-center gap-2 shadow-lg shadow-primary/25"
        >
          <Plus size={16} weight="bold" /> Sell
        </button>
      </div>

      {/* Search & Categories */}
      <div className="space-y-3">
        <div className="relative">
          <MagnifyingGlass size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search marketplace..."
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

      {/* Create Listing Form */}
      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border rounded-2xl p-5 space-y-3"
        >
          <input
            placeholder="Item title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full bg-muted/50 border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
          <textarea
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={2}
            className="w-full bg-muted/50 border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              placeholder="Price (₦)"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              type="number"
              className="w-full bg-muted/50 border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full bg-muted/50 border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              {categories.filter((c) => c !== "All").map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <button onClick={handleCreateListing} className="w-full bg-primary text-primary-foreground py-2.5 rounded-xl font-medium text-sm hover:opacity-90">
            Post Listing
          </button>
        </motion.div>
      )}

      {/* Listings Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Tag size={48} className="mx-auto mb-4 opacity-30" />
          <p className="font-medium">No listings found</p>
          <p className="text-sm">Be the first to sell something!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filtered.map((l, i) => (
            <motion.div
              key={l.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => navigate(`/marketplace/${l.id}`)}
              className="bg-card border border-border rounded-2xl overflow-hidden hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="aspect-[4/3] bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                <Tag size={40} className="text-primary/30 group-hover:scale-110 transition-transform" />
              </div>
              <div className="p-4">
                <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                  <span className="bg-muted px-2 py-0.5 rounded-full">{l.category}</span>
                  <span className="flex items-center gap-0.5"><MapPin size={10} /> {l.location}</span>
                </div>
                <h3 className="font-semibold text-sm truncate">{l.title}</h3>
                <p className="text-lg font-bold text-primary mt-1">₦{typeof l.price === 'number' ? l.price.toLocaleString() : l.price}</p>
                <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Heart size={12} /> 0</span>
                  <span className="flex items-center gap-1"><ChatCircle size={12} /> 0</span>
                  <span className="ml-auto">{l.userName}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}