import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useCommunity } from "@/context/CommunityContext";
import { toast } from "sonner";
import { Shield, Users, WarningCircle, Tag, Briefcase, Toolbox, Eye, Check, X, Sliders, Star, Trash } from "@phosphor-icons/react";

export default function Admin() {
  const navigate = useNavigate();
  const { state, dispatch } = useCommunity();
  const { user, posts, reports, marketplaceItems: listings, jobs, artisans, users } = state;

  if (!user || user.role !== "admin") {
    return (
      <div className="text-center py-24">
        <Shield size={64} className="mx-auto mb-4 text-muted-foreground/30" />
        <p className="font-medium text-lg">Admin access required</p>
        <button onClick={() => navigate("/")} className="mt-4 bg-primary text-primary-foreground px-6 py-2.5 rounded-xl font-medium hover:opacity-90">
          Go Home
        </button>
      </div>
    );
  }

  const stats = [
    { label: "Users", value: (users || []).length, icon: Users, color: "text-primary" },
    { label: "Posts", value: (posts || []).length, icon: Eye, color: "text-accent" },
    { label: "Reports", value: (reports || []).length, icon: WarningCircle, color: "text-destructive" },
    { label: "Listings", value: (listings || []).length, icon: Tag, color: "text-success" },
    { label: "Jobs", value: (jobs || []).length, icon: Briefcase, color: "text-warning" },
    { label: "Artisans", value: (artisans || []).length, icon: Toolbox, color: "text-primary" },
  ];

  const handleResolveReport = (reportId: string, status: "in-progress" | "resolved") => {
    dispatch({ type: "UPDATE_REPORT_STATUS_BY_ID", payload: { reportId, status } });
    toast.success(`Report ${status === "resolved" ? "resolved" : "marked in-progress"}`);
  };

  const handleDeletePost = (postId: string) => {
    dispatch({ type: "DELETE_POST", payload: postId });
    toast.success("Post deleted");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Shield size={24} className="text-accent" weight="fill" /> Admin Panel
        </h1>
        <p className="text-muted-foreground text-sm">Manage your community</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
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
              <Icon size={20} className={`mx-auto ${s.color}`} weight="fill" />
              <p className="text-lg font-bold mt-1">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Pending Reports */}
      <div className="bg-card border border-border rounded-2xl p-5">
        <h3 className="font-semibold mb-3 flex items-center gap-2">
          <WarningCircle size={16} className="text-destructive" /> Pending Reports
        </h3>
        {(reports || []).filter((r) => r.status === "pending").length === 0 ? (
          <p className="text-sm text-muted-foreground">No pending reports</p>
        ) : (
          <div className="space-y-3">
            {(reports || []).filter((r) => r.status === "pending").map((r) => (
              <div key={r.id} className="flex items-start gap-3 p-3 bg-destructive/5 rounded-xl">
                <div className="w-8 h-8 rounded-lg bg-destructive/10 flex items-center justify-center text-destructive shrink-0">
                  <WarningCircle size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{r.title}</p>
                  <p className="text-xs text-muted-foreground">{r.description.substring(0, 60)}...</p>
                  <p className="text-xs text-muted-foreground mt-0.5">by {r.userId} · {r.location}</p>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button
                    onClick={() => handleResolveReport(r.id, "in-progress")}
                    className="w-8 h-8 rounded-lg bg-warning/10 text-warning flex items-center justify-center hover:bg-warning/20 transition-all"
                    title="Mark in progress"
                  >
                    <Sliders size={14} />
                  </button>
                  <button
                    onClick={() => handleResolveReport(r.id, "resolved")}
                    className="w-8 h-8 rounded-lg bg-success/10 text-success flex items-center justify-center hover:bg-success/20 transition-all"
                    title="Resolve"
                  >
                    <Check size={14} weight="bold" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Posts */}
      <div className="bg-card border border-border rounded-2xl p-5">
        <h3 className="font-semibold mb-3 flex items-center gap-2">
          <Eye size={16} className="text-primary" /> Recent Posts
        </h3>
        {(posts || []).length === 0 ? (
          <p className="text-sm text-muted-foreground">No posts yet</p>
        ) : (
          <div className="space-y-2">
            {(posts || []).slice(0, 5).map((p) => (
              <div key={p.id} className="flex items-center gap-3 p-2 hover:bg-muted/50 rounded-xl transition-all">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold shrink-0">
                  {p.userName?.charAt(0) || "?"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate">{p.content}</p>
                  <p className="text-xs text-muted-foreground">{p.userName} · {new Date(p.timestamp).toLocaleDateString()}</p>
                </div>
                <button
                  onClick={() => handleDeletePost(p.id)}
                  className="w-8 h-8 rounded-lg bg-destructive/10 text-destructive flex items-center justify-center hover:bg-destructive/20 transition-all shrink-0"
                >
                  <Trash size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Community Users */}
      <div className="bg-card border border-border rounded-2xl p-5">
        <h3 className="font-semibold mb-3 flex items-center gap-2">
          <Users size={16} className="text-accent" /> Community Members
        </h3>
        <div className="space-y-2">
          {(users || []).map((u) => (
            <div key={u.id} className="flex items-center gap-3 p-2 hover:bg-muted/50 rounded-xl transition-all">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center text-primary text-xs font-bold shrink-0">
                {u.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{u.name}</p>
                <p className="text-xs text-muted-foreground">{u.neighborhood} · {u.points} pts</p>
              </div>
              {u.role === "admin" && (
                <span className="text-[10px] bg-accent/10 text-accent px-2 py-0.5 rounded-full">Admin</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}