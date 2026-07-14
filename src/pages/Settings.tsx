import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useCommunity } from "@/context/CommunityContext";
import { toast } from "sonner";
import { Sun, Moon, Bell, Globe, Shield, MapPin, SignOut, CaretRight, User, QrCode } from "@phosphor-icons/react";

const languages = [
  { code: "en", name: "English", native: "English" },
  { code: "yo", name: "Yoruba", native: "Èdè Yorùbá" },
  { code: "ha", name: "Hausa", native: "Hausa" },
  { code: "ig", name: "Igbo", native: "Igbo" },
  { code: "pcm", name: "Pidgin", native: "Pidgin English" },
];

export default function Settings() {
  const navigate = useNavigate();
  const { state, dispatch } = useCommunity();
  const { user, settings } = state;
  const [lang, setLang] = useState(settings.language || "en");
  const [notifications, setNotifications] = useState(settings.notifications ?? true);
  const [darkMode, setDarkMode] = useState(settings.darkMode ?? false);

  const handleUpdateSettings = (key: string, value: any) => {
    dispatch({ type: "UPDATE_SETTINGS", payload: { ...settings, [key]: value } });
    if (key === "darkMode") {
      document.documentElement.classList.toggle("dark", value);
    }
    toast.success("Settings updated");
  };

  const handleLogout = () => {
    dispatch({ type: "LOGOUT" });
    toast.success("Signed out");
    navigate("/");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground text-sm">Customize your experience</p>
      </div>

      {/* Profile Summary */}
      {user && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border rounded-2xl p-4 flex items-center gap-3"
        >
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold">
            {user.name.charAt(0)}
          </div>
          <div className="flex-1">
            <p className="font-semibold">{user.name}</p>
            <p className="text-xs text-muted-foreground">{user.neighborhood}</p>
          </div>
          <CaretRight size={18} className="text-muted-foreground" />
        </motion.div>
      )}

      {/* Appearance */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-border">
          <h3 className="font-semibold text-sm">Appearance</h3>
        </div>
        <div className="divide-y divide-border">
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center">
                {darkMode ? <Moon size={18} /> : <Sun size={18} />}
              </div>
              <div>
                <p className="text-sm font-medium">Dark Mode</p>
                <p className="text-xs text-muted-foreground">Toggle dark theme</p>
              </div>
            </div>
            <button
              onClick={() => { setDarkMode(!darkMode); handleUpdateSettings("darkMode", !darkMode); }}
              className={`w-12 h-6 rounded-full transition-all relative ${darkMode ? "bg-primary" : "bg-muted-foreground/30"}`}
            >
              <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all ${darkMode ? "left-6" : "left-0.5"}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Language */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-border">
          <h3 className="font-semibold text-sm flex items-center gap-2">
            <Globe size={16} className="text-primary" /> Language
          </h3>
        </div>
        <div className="divide-y divide-border">
          {languages.map((l) => (
            <button
              key={l.code}
              onClick={() => { setLang(l.code); handleUpdateSettings("language", l.code); }}
              className="w-full p-4 flex items-center justify-between hover:bg-muted/50 transition-all text-left"
            >
              <div>
                <p className="text-sm font-medium">{l.native}</p>
                <p className="text-xs text-muted-foreground">{l.name}</p>
              </div>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                lang === l.code ? "border-primary" : "border-muted-foreground/30"
              }`}>
                {lang === l.code && <div className="w-2.5 h-2.5 rounded-full bg-primary" />}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-card border border-border rounded-2xl p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center">
              <Bell size={18} />
            </div>
            <div>
              <p className="text-sm font-medium">Push Notifications</p>
              <p className="text-xs text-muted-foreground">Receive alerts from your community</p>
            </div>
          </div>
          <button
            onClick={() => { setNotifications(!notifications); handleUpdateSettings("notifications", !notifications); }}
            className={`w-12 h-6 rounded-full transition-all relative ${notifications ? "bg-primary" : "bg-muted-foreground/30"}`}
          >
            <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all ${notifications ? "left-6" : "left-0.5"}`} />
          </button>
        </div>
      </div>

      {/* Account */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-border">
          <h3 className="font-semibold text-sm">Account</h3>
        </div>
        <div className="divide-y divide-border">
          <button className="w-full p-4 flex items-center gap-3 hover:bg-muted/50 transition-all text-left">
            <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center">
              <User size={18} />
            </div>
            <span className="text-sm font-medium flex-1">Edit Profile</span>
            <CaretRight size={16} className="text-muted-foreground" />
          </button>
          <button className="w-full p-4 flex items-center gap-3 hover:bg-muted/50 transition-all text-left">
            <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center">
              <MapPin size={18} />
            </div>
            <span className="text-sm font-medium flex-1">Change Neighborhood</span>
            <CaretRight size={16} className="text-muted-foreground" />
          </button>
          <button className="w-full p-4 flex items-center gap-3 hover:bg-muted/50 transition-all text-left">
            <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center">
              <QrCode size={18} />
            </div>
            <span className="text-sm font-medium flex-1">Emergency Contacts</span>
            <CaretRight size={16} className="text-muted-foreground" />
          </button>
          {user && (
            <button
              onClick={handleLogout}
              className="w-full p-4 flex items-center gap-3 hover:bg-destructive/5 transition-all text-left"
            >
              <div className="w-9 h-9 rounded-lg bg-destructive/10 flex items-center justify-center">
                <SignOut size={18} className="text-destructive" />
              </div>
              <span className="text-sm font-medium text-destructive flex-1">Sign Out</span>
              <CaretRight size={16} className="text-destructive/50" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}