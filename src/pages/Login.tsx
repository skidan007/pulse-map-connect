import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useCommunity, type User, neighborhoods, languages } from "@/context/CommunityContext";
import { toast } from "sonner";
import { User, Envelope, Phone, MapPin, Globe, Eye, EyeSlash } from "@phosphor-icons/react";

export default function Login() {
  const navigate = useNavigate();
  const { state, dispatch } = useCommunity();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [form, setForm] = useState({ name: "", email: "", phone: "", neighborhood: "", language: "en" as User["language"] });
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = () => {
    if (!form.email.trim()) {
      toast.error("Please enter your email");
      return;
    }
    const existing = state.users.find((u) => u.email === form.email);
    if (existing) {
      dispatch({ type: "SET_USER", payload: existing });
      toast.success(`Welcome back, ${existing.name}!`);
      navigate("/feed");
    } else {
      toast.error("No account found with that email. Try registering.");
    }
  };

  const handleRegister = () => {
    if (!form.name.trim() || !form.email.trim() || !form.neighborhood) {
      toast.error("Please fill in all fields");
      return;
    }
    const newUser: User = {
      id: "u" + Date.now(),
      name: form.name,
      email: form.email,
      phone: form.phone,
      avatar: "",
      neighborhood: form.neighborhood,
      role: "resident",
      joinedAt: new Date().toISOString(),
      verified: false,
      language: form.language,
    };
    dispatch({ type: "SET_USER", payload: newUser });
    toast.success(`Welcome to CommunityConnect, ${form.name}!`);
    navigate("/feed");
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-primary mx-auto mb-4 flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-primary/30">
            C
          </div>
          <h1 className="text-2xl font-bold">CommunityConnect</h1>
          <p className="text-muted-foreground text-sm">Your Neighborhood, Connected</p>
        </div>

        {/* Tabs */}
        <div className="bg-card border border-border rounded-2xl p-1 flex mb-6">
          <button
            onClick={() => setMode("login")}
            className={`flex-1 py-2.5 text-sm font-medium rounded-xl transition-all ${
              mode === "login" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground"
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => setMode("register")}
            className={`flex-1 py-2.5 text-sm font-medium rounded-xl transition-all ${
              mode === "register" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground"
            }`}
          >
            Join
          </button>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
          {mode === "register" && (
            <>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Full Name</label>
                <div className="relative">
                  <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your full name"
                    className="w-full bg-muted/50 border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
              </div>
            </>
          )}
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Email</label>
            <div className="relative">
              <Envelope size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="your@email.com"
                type="email"
                className="w-full bg-muted/50 border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
          </div>
          {mode === "register" && (
            <>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Phone (optional)</label>
                <div className="relative">
                  <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+234 801 234 5678"
                    className="w-full bg-muted/50 border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Neighborhood</label>
                <div className="relative">
                  <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground z-10" />
                  <select
                    value={form.neighborhood}
                    onChange={(e) => setForm({ ...form, neighborhood: e.target.value })}
                    className="w-full bg-muted/50 border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 appearance-none"
                  >
                    <option value="">Select neighborhood</option>
                    {neighborhoods.map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Preferred Language</label>
                <div className="relative">
                  <Globe size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground z-10" />
                  <select
                    value={form.language}
                    onChange={(e) => setForm({ ...form, language: e.target.value as User["language"] })}
                    className="w-full bg-muted/50 border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 appearance-none"
                  >
                    {languages.map((l) => (
                      <option key={l.code} value={l.code}>{l.native} ({l.name})</option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          <button
            onClick={mode === "login" ? handleLogin : handleRegister}
            className="w-full bg-primary text-primary-foreground py-3 rounded-xl font-medium hover:opacity-90 transition-all shadow-lg shadow-primary/25"
          >
            {mode === "login" ? "Sign In" : "Join CommunityConnect"}
          </button>

          <p className="text-xs text-center text-muted-foreground">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>

        {/* Demo Users */}
        <div className="mt-6 bg-card border border-border rounded-2xl p-4">
          <p className="text-xs font-medium text-muted-foreground mb-2">Quick Demo Access</p>
          <div className="grid grid-cols-2 gap-2">
            {state.users.slice(0, 4).map((u) => (
              <button
                key={u.id}
                onClick={() => {
                  dispatch({ type: "SET_USER", payload: u });
                  toast.success(`Signed in as ${u.name}`);
                  navigate("/feed");
                }}
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-muted/50 hover:bg-muted text-left transition-all text-xs"
              >
                <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-[8px]">
                  {u.name.charAt(0)}
                </div>
                <div className="truncate">
                  <p className="font-medium truncate">{u.name}</p>
                  <p className="text-muted-foreground truncate">{u.neighborhood}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}