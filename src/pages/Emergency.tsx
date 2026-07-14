import { useState } from "react";
import { motion } from "framer-motion";
import { useCommunity, generateId } from "@/context/CommunityContext";
import { toast } from "sonner";
import { Siren, Phone, MapPin, Users, Shield, WarningCircle, ArrowRight } from "@phosphor-icons/react";

const emergencyContacts = [
  { name: "Emergency Services", number: "112", icon: Phone, color: "bg-destructive" },
  { name: "Police", number: "199", icon: Shield, color: "bg-primary" },
  { name: "Fire Service", number: "121", icon: WarningCircle, color: "bg-warning" },
  { name: "Lagos Emergency", number: "767", icon: Siren, color: "bg-accent" },
  { name: "NEMA", number: "0800 888 8888", icon: Users, color: "bg-success" },
];

export default function Emergency() {
  const { state, dispatch } = useCommunity();
  const [showAlert, setShowAlert] = useState(false);
  const [alertType, setAlertType] = useState("");

  const handleSOS = () => {
    const alert = {
      id: generateId(),
      userId: state.user?.id || "anonymous",
      userName: state.user?.name || "Anonymous",
      type: alertType || "general",
      location: state.user?.neighborhood || "Unknown",
      timestamp: new Date().toISOString(),
      message: "SOS Emergency Alert!",
    };
    dispatch({ type: "ADD_NOTIFICATION", payload: {
      id: generateId(), type: "alert", title: "🚨 EMERGENCY ALERT",
      message: `${alert.userName} sent an SOS from ${alert.location}`,
      timestamp: new Date().toISOString(), read: false,
    }});
    toast.error("SOS alert sent to your community! Help is being notified.");
    setShowAlert(false);
  };

  return (
    <div className="space-y-6">
      {/* SOS Button */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-center"
      >
        <button
          onClick={() => setShowAlert(true)}
          className="w-32 h-32 mx-auto rounded-full bg-destructive text-white flex flex-col items-center justify-center shadow-2xl shadow-destructive/40 hover:scale-105 active:scale-95 transition-all"
        >
          <Siren size={40} weight="fill" className="animate-pulse-glow" />
          <span className="text-sm font-bold mt-1">SOS</span>
        </button>
        <p className="text-sm text-muted-foreground mt-3">Tap for emergency alert</p>
      </motion.div>

      {/* Alert Type Dialog */}
      {showAlert && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border-2 border-destructive/30 rounded-2xl p-5 space-y-3"
        >
          <h3 className="font-bold text-center text-destructive">🚨 Select Alert Type</h3>
          <div className="grid grid-cols-2 gap-2">
            {["Medical", "Fire", "Security", "Accident", "Fire", "Other"].map((t) => (
              <button
                key={t}
                onClick={() => { setAlertType(t); handleSOS(); }}
                className="bg-muted hover:bg-destructive/10 hover:border-destructive/30 border border-border rounded-xl py-3 text-sm font-medium transition-all"
              >
                {t}
              </button>
            ))}
          </div>
          <button onClick={() => setShowAlert(false)} className="w-full text-sm text-muted-foreground py-2">Cancel</button>
        </motion.div>
      )}

      {/* Emergency Contacts */}
      <div>
        <h2 className="font-semibold text-lg mb-3">Emergency Contacts</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {emergencyContacts.map((c) => {
            const Icon = c.icon;
            return (
              <motion.a
                key={c.name}
                href={`tel:${c.number.replace(/[^0-9]/g, "")}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-card border border-border rounded-2xl p-4 flex items-center gap-3 hover:shadow-md transition-all group"
              >
                <div className={`w-12 h-12 rounded-xl ${c.color} flex items-center justify-center text-white group-hover:scale-110 transition-transform`}>
                  <Icon size={24} weight="fill" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-sm">{c.name}</p>
                  <p className="text-lg font-bold text-primary">{c.number}</p>
                </div>
                <ArrowRight size={20} className="text-muted-foreground group-hover:text-primary transition-colors" />
              </motion.a>
            );
          })}
        </div>
      </div>

      {/* Safety Tips */}
      <div className="bg-card border border-border rounded-2xl p-5">
        <h3 className="font-semibold mb-3 flex items-center gap-2">
          <Shield size={18} className="text-primary" /> Safety Tips
        </h3>
        <ul className="space-y-2">
          {[
            "Stay calm and assess the situation",
            "Call emergency services immediately",
            "Share your live location with trusted contacts",
            "Follow instructions from authorities",
            "Keep emergency numbers saved in your phone",
          ].map((tip, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
              <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
              {tip}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}