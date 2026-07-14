import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useCommunity } from "@/context/CommunityContext";
import { toast } from "sonner";
import { User, Pencil, MapPin, Shield, Star, Heart, Tag, Briefcase, WarningCircle, Clock, ArrowRight } from "@phosphor-icons/react";

export default function Profile() {
  const navigate = useNavigate();
  const { state, dispatch } = useCommunity();
  const { user, posts, reports, marketplaceItems: listings } = state;
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || "");

  if (!user) {
    return (
      <div className="text-center py-24">
        <User size={64} className="mx-auto mb-4 text-muted-foreground/30" />
        <p className="font-medium text-lg">Sign in to view your profile</p>
        <button onClick={() => navigate("/login")} className="mt-4 bg-primary text-primary-foreground px-6 py-2.5 rounded-xl font-medium hover:opacity-90">
          Sign In
        </button>
      </div>
    );
  }

  const handleSave = () => {
    if (name.trim()) {
      dispatch({ type: "UPDATE_USER", payload: { ...user, name: name.trim() } });
      setEditing(false);
      toast.success("Profile updated!");
    }
  };

  const userPosts = (posts || []).filter((p) => p.userId === user.id);
  const userReports = (reports || []).filter((r) => r.userId === user.id);
  const userListings = (listings || []).filter((l) => l.userId === user.id);

  const stats = [
    { label: "Posts", value: userPosts.length, icon: Heart, color: "text-primary" },
    { label: "Reports", value: userReports.length, icon: WarningCircle, color: "text-destructive" },
    { label: "Listings", value: userListings.length, icon: Tag, color: "text-accent" },
    { label: "Points", value: user.points || 0, icon: Star, color: "text-warning" },
  ];

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card border border-border rounded-2xl p-6 text-center">
        <div className="relative w-20 h-20 mx-auto">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-2xl font-bold">
            {user.name.charAt(0)}
          </div>
          <button
            onClick={() => setEditing(!editing)}
            className="absolute -bottom-1 -right-1 w-7 h-7 bg-primary text-white rounded-full flex items-center justify-center hover:scale-105 transition-all shadow-lg"
          >
            <Pencil size={14} weight="fill" />
          </button>
        </div>
        {editing ? (
          <div className="mt-4 space-y-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="text-center bg-muted/50 border border-border rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 w-full max-w-xs"
              placeholder="Your name"
            />
            <div className="flex gap-2 justify-center">
              <button onClick={handleSave} className="bg-primary text-primary-foreground px-4 py-1.5 rounded-lg text-xs font-medium hover:opacity-90">Save</button>
              <button onClick={() => setEditing(false)} className="bg-muted text-muted-foreground px-4 py-1.5 rounded-lg text-xs font-medium hover:opacity-90">Cancel</button>
            </div>
          </div>
        ) : (
          <>
            <h2 className="text-xl font-bold mt-4">{user.name}</h2>
            <p className="text-sm text-muted-foreground">@{user.name.toLowerCase().replace(/\s+/g, "")}</p>
            <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground mt-1">
              <MapPin size={12} /> {user.neighborhood}
            </div>
            {user.role === "admin" && (
              <span className="inline-flex items-center gap-1 text-xs bg-accent/10 text-accent px-3 py-0.5 rounded-full mt-2">
                <Shield size={12} weight="fill" /> Admin
              </span>
            )}
          </>
        )}
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {stats.map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-card border border-border rounded-xl p-4 text-center hover:shadow-md transition-all"
            >
              <Icon size={20} className={`mx-auto ${s.color}`} />
              <p className="text-lg font-bold mt-1">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Quick Links */}
      <div className="space-y-2">
        {[
          { label: "My Posts", icon: Heart, color: "text-primary", path: "/feed" },
          { label: "My Reports", icon: WarningCircle, color: "text-destructive", path: "/reports" },
          { label: "My Listings", icon: Tag, color: "text-accent", path: "/marketplace" },
          { label: "Settings", icon: User, color: "text-muted-foreground", path: "/settings" },
          { label: "Admin Panel", icon: Shield, color: "text-accent", path: "/admin", admin: true },
        ].filter((l) => !l.admin || user.role === "admin").map((l) => {
          const Icon = l.icon;
          return (
            <button
              key={l.label}
              onClick={() => navigate(l.path)}
              className="w-full bg-card border border-border rounded-xl p-4 flex items-center gap-3 hover:shadow-md transition-all group"
            >
              <div className={`w-10 h-10 rounded-xl bg-muted flex items-center justify-center ${l.color} group-hover:scale-110 transition-transform`}>
                <Icon size={18} />
              </div>
              <span className="flex-1 text-left font-medium text-sm">{l.label}</span>
              <ArrowRight size={16} className="text-muted-foreground group-hover:text-primary transition-colors" />
            </button>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="bg-card border border-border rounded-2xl p-5">
        <h3 className="font-semibold mb-3 flex items-center gap-2">
          <Clock size={16} className="text-primary" /> Recent Activity
        </h3>
        {userPosts.length > 0 ? (
          <div className="space-y-2">
            {userPosts.slice(0, 3).map((p) => (
              <div key={p.id} className="flex items-start gap-2 text-sm py-1">
                <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                <span className="text-muted-foreground">{p.content.substring(0, 60)}...</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No recent activity. Start posting!</p>
        )}
      </div>
    </div>
  );
}