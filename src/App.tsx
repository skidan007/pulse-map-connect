import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { CommunityProvider, useCommunity } from "@/context/CommunityContext";
import Navigation from "@/components/Navigation";
import { Toaster } from "sonner";
import { AnimatePresence } from "framer-motion";

import Feed from "@/pages/Feed";
import Notifications from "@/pages/Notifications";
import Map from "@/pages/Map";
import Reports from "@/pages/Reports";
import Emergency from "@/pages/Emergency";
import Marketplace from "@/pages/Marketplace";
import MarketplaceDetail from "@/pages/MarketplaceDetail";
import Artisans from "@/pages/Artisans";
import Jobs from "@/pages/Jobs";
import Profile from "@/pages/Profile";
import Admin from "@/pages/Admin";
import Login from "@/pages/Login";
import Settings from "@/pages/Settings";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { state } = useCommunity();
  if (!state.user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AppContent() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />
      <main className="lg:pl-64 pb-16 lg:pb-0 min-h-screen">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={<Navigate to="/feed" replace />} />
              <Route path="/feed" element={<Feed />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/map" element={<Map />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/emergency" element={<Emergency />} />
              <Route path="/marketplace" element={<Marketplace />} />
              <Route path="/marketplace/:id" element={<MarketplaceDetail />} />
              <Route path="/artisans" element={<Artisans />} />
              <Route path="/jobs" element={<Jobs />} />
              <Route path="/login" element={<Login />} />
              <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              <Route path="/admin" element={<ProtectedRoute><Admin /></ProtectedRoute>} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <CommunityProvider>
        <AppContent />
        <Toaster position="top-right" richColors closeButton />
      </CommunityProvider>
    </BrowserRouter>
  );
}