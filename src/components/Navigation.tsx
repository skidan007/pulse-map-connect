import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useCommunity } from "@/context/CommunityContext";
import {
  House,
  MapPin,
  WarningCircle,
  Siren,
  Storefront,
  Wrench,
  Briefcase,
  Bell,
  Gear,
  User,
  X,
  List,
  Plus,
} from "@phosphor-icons/react";

const navItems = [
  { path: "/feed", label: "Feed", icon: House },
  { path: "/map", label: "Map", icon: MapPin },
  { path: "/reports", label: "Reports", icon: WarningCircle },
  { path: "/emergency", label: "SOS", icon: Siren },
  { path: "/marketplace", label: "Market", icon: Storefront },
  { path: "/artisans", label: "Artisans", icon: Wrench },
  { path: "/jobs", label: "Jobs", icon: Briefcase },
];

export default function Navigation() {
  const navigate = useNavigate();
  const location = useLocation();
  const { state, dispatch } = useCommunity();
  const { sidebarOpen, user, notifications } = state;

  const unreadCount = (notifications || []).filter((n) => !n.read).length;

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:z-40 bg-card border-r border-border">
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 h-16 border-b border-border">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-lg">
            C
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">Community</h1>
            <p className="text-xs text-muted-foreground">Connect</p>
          </div>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname.startsWith(item.path) || 
              (location.pathname === "/" && item.path === "/feed");
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-primary/10 text-primary shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon size={20} weight={isActive ? "fill" : "regular"} />
                <span>{item.label}</span>
                {item.path === "/emergency" && (
                  <span className="ml-auto w-2 h-2 rounded-full bg-destructive animate-pulse-glow" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="px-3 py-4 border-t border-border space-y-1">
          <button
            onClick={() => navigate("/notifications")}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-all"
          >
            <Bell size={20} />
            <span>Notifications</span>
            {unreadCount > 0 && (
              <span className="ml-auto bg-destructive text-white text-xs font-bold px-2 py-0.5 rounded-full min-w-[20px] text-center">
                {unreadCount}
              </span>
            )}
          </button>
          <button
            onClick={() => navigate(user ? "/profile" : "/login")}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-all"
          >
            {user ? (
              <>
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold">
                  {user.name.charAt(0)}
                </div>
                <div className="flex-1 text-left">
                  <p className="text-foreground text-sm font-medium truncate">{user.name}</p>
                  <p className="text-xs truncate">{user.neighborhood}</p>
                </div>
              </>
            ) : (
              <>
                <User size={20} />
                <span>Sign In</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-card/95 backdrop-blur-lg border-t border-border safe-area-bottom">
        <div className="flex items-center justify-around h-16 px-2">
          {navItems.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname.startsWith(item.path) ||
              (location.pathname === "/" && item.path === "/feed");
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`relative flex flex-col items-center justify-center px-3 py-1 rounded-xl transition-all duration-200 ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`}
              >
                <div className={`relative ${isActive ? "scale-110" : ""}`}>
                  <Icon size={22} weight={isActive ? "fill" : "regular"} />
                  {item.path === "/emergency" && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-destructive animate-pulse-glow" />
                  )}
                </div>
                <span className="text-[10px] font-medium mt-0.5">{item.label}</span>
              </button>
            );
          })}
          {/* More button */}
          <button
            onClick={() => dispatch({ type: "TOGGLE_SIDEBAR" })}
            className="flex flex-col items-center justify-center px-3 py-1 text-muted-foreground"
          >
            <List size={22} />
            <span className="text-[10px] font-medium mt-0.5">More</span>
          </button>
        </div>
      </nav>

      {/* Mobile More Menu (Drawer) */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => dispatch({ type: "TOGGLE_SIDEBAR" })}
              className="lg:hidden fixed inset-0 z-50 bg-black/40"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 250 }}
              className="lg:hidden fixed top-0 right-0 bottom-0 w-72 z-50 bg-card shadow-2xl"
            >
              <div className="flex items-center justify-between px-5 h-16 border-b border-border">
                <h2 className="font-bold text-lg">Menu</h2>
                <button
                  onClick={() => dispatch({ type: "TOGGLE_SIDEBAR" })}
                  className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="py-3 px-3 space-y-1">
                {navItems.slice(5).map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname.startsWith(item.path);
                  return (
                    <button
                      key={item.path}
                      onClick={() => { navigate(item.path); dispatch({ type: "TOGGLE_SIDEBAR" }); }}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                        isActive
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      <Icon size={20} weight={isActive ? "fill" : "regular"} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
                <hr className="my-2 border-border" />
                <button
                  onClick={() => { navigate("/notifications"); dispatch({ type: "TOGGLE_SIDEBAR" }); }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-muted-foreground hover:bg-muted"
                >
                  <Bell size={20} />
                  <span>Notifications</span>
                  {unreadCount > 0 && (
                    <span className="ml-auto bg-destructive text-white text-xs font-bold px-2 py-0.5 rounded-full">{unreadCount}</span>
                  )}
                </button>
                <button
                  onClick={() => { navigate(user ? "/profile" : "/login"); dispatch({ type: "TOGGLE_SIDEBAR" }); }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-muted-foreground hover:bg-muted"
                >
                  <User size={20} />
                  <span>{user ? "Profile" : "Sign In"}</span>
                </button>
                <button
                  onClick={() => { navigate("/settings"); dispatch({ type: "TOGGLE_SIDEBAR" }); }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-muted-foreground hover:bg-muted"
                >
                  <Gear size={20} />
                  <span>Settings</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}