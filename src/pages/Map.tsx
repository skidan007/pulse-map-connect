import { useState } from "react";
import { motion } from "framer-motion";
import { useCommunity } from "@/context/CommunityContext";
import { MapPin, WarningCircle, MagnifyingGlass, Funnel, DotsThree, Crosshair } from "@phosphor-icons/react";

const locations = [
  { name: "Ikoyi", lat: 6.449, lng: 3.434, issues: 3 },
  { name: "Victoria Island", lat: 6.428, lng: 3.421, issues: 1 },
  { name: "Yaba", lat: 6.456, lng: 3.382, issues: 5 },
  { name: "Surulere", lat: 6.500, lng: 3.350, issues: 2 },
  { name: "Maitama", lat: 9.083, lng: 7.482, issues: 4 },
  { name: "Gwarinpa", lat: 9.083, lng: 7.482, issues: 2 },
  { name: "Enugu", lat: 6.447, lng: 7.504, issues: 3 },
  { name: "Ajah", lat: 6.467, lng: 3.600, issues: 6 },
];

export default function Map() {
  const { state } = useCommunity();
  const { reports } = state;
  const [search, setSearch] = useState("");

  const filtered = locations.filter((l) =>
    l.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Community Map</h1>
          <p className="text-muted-foreground text-sm">Explore issues and events near you</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <MagnifyingGlass size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search neighborhoods..."
          className="w-full bg-card border border-border rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
      </div>

      {/* Map Visualization (simplified grid) */}
      <div className="bg-card border border-border rounded-2xl p-6">
        <div className="relative aspect-[4/3] bg-gradient-to-br from-primary/5 via-accent/5 to-success/5 rounded-xl overflow-hidden border border-border">
          {/* Grid-based map */}
          <div className="absolute inset-0 grid grid-cols-4 grid-rows-3 gap-2 p-4">
            {filtered.map((loc) => {
              const col = Math.floor(Math.random() * 4);
              const row = Math.floor(Math.random() * 3);
              return (
                <motion.div
                  key={loc.name}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-card/80 backdrop-blur-sm border border-border rounded-xl p-2 flex flex-col items-center justify-center text-center cursor-pointer hover:shadow-md hover:border-primary/30 transition-all"
                  style={{ gridColumn: col + 1, gridRow: row + 1 }}
                >
                  <MapPin size={18} className="text-primary" weight="fill" />
                  <p className="text-[10px] font-medium mt-0.5">{loc.name}</p>
                  <span className={`text-[10px] font-bold ${
                    loc.issues > 4 ? "text-destructive" : loc.issues > 2 ? "text-warning" : "text-success"
                  }`}>
                    {loc.issues} issues
                  </span>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Reports List */}
      <div className="space-y-3">
        <h2 className="font-semibold text-lg">Recent Reports</h2>
        {(reports || []).map((r, i) => (
          <motion.div
            key={r.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-card border border-border rounded-2xl p-4 flex gap-3 items-start hover:shadow-sm transition-all"
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              r.status === "resolved" ? "bg-success/10 text-success" :
              r.status === "in-progress" ? "bg-warning/10 text-warning" :
              "bg-destructive/10 text-destructive"
            }`}>
              <WarningCircle size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-medium text-sm">{r.title}</h3>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                  r.status === "resolved" ? "bg-success/10 text-success" :
                  r.status === "in-progress" ? "bg-warning/10 text-warning" :
                  "bg-destructive/10 text-destructive"
                }`}>
                  {r.status}
                </span>
              </div>
              <p className="text-sm text-muted-foreground mt-0.5">{r.description}</p>
              <p className="text-xs text-muted-foreground mt-1">{r.location} · {r.upvotes} upvotes</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}