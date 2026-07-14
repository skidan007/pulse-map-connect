import { motion } from "framer-motion";
import { useCommunity } from "@/context/CommunityContext";
import { Bell, Warning, ChatCircle, Calendar, MapPin, Briefcase, Check, X } from "@phosphor-icons/react";

const typeIcons: Record<string, typeof Bell> = {
  alert: Warning, message: ChatCircle, event: Calendar, report: MapPin, marketplace: Bell, job: Briefcase, system: Bell,
};

const typeColors: Record<string, string> = {
  alert: "text-destructive bg-destructive/10",
  message: "text-accent bg-accent/10",
  event: "text-primary bg-primary/10",
  report: "text-warning bg-warning/10",
  system: "text-muted-foreground bg-muted",
};

export default function Notifications() {
  const { state, dispatch } = useCommunity();
  const { notifications } = state;

  const markAllRead = () => dispatch({ type: "MARK_ALL_NOTIFICATIONS_READ" });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Notifications</h1>
          <p className="text-muted-foreground text-sm">Stay informed</p>
        </div>
        {(notifications || []).some((n) => !n.read) && (
          <button onClick={markAllRead} className="text-sm text-primary font-medium hover:underline flex items-center gap-1">
            <Check size={16} /> Mark all read
          </button>
        )}
      </div>

      {(notifications || []).length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Bell size={48} className="mx-auto mb-4 opacity-30" />
          <p className="font-medium">No notifications yet</p>
          <p className="text-sm">We'll notify you when something happens</p>
        </div>
      ) : (
        <div className="space-y-2">
          {(notifications || []).map((n, i) => {
            const Icon = typeIcons[n.type] || Bell;
            const colorClass = typeColors[n.type] || "text-muted-foreground bg-muted";
            return (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                className={`bg-card border border-border rounded-2xl p-4 flex gap-3 items-start transition-all hover:shadow-sm ${
                  !n.read ? "border-l-4 border-l-primary" : ""
                }`}
              >
                <div className={`w-10 h-10 rounded-xl ${colorClass} flex items-center justify-center shrink-0`}>
                  <Icon size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-sm">{n.title}</p>
                      <p className="text-sm text-muted-foreground">{n.message}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {!n.read && <span className="w-2 h-2 rounded-full bg-primary" />}
                      <button
                        onClick={() => dispatch({ type: "MARK_NOTIFICATION_READ", payload: n.id })}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(n.timestamp).toLocaleDateString()}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}