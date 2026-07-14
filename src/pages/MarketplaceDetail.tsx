import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useCommunity } from "@/context/CommunityContext";
import { ChatCircle, Heart, MapPin, Tag, Calendar, ArrowLeft, Share } from "@phosphor-icons/react";

export default function MarketplaceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state } = useCommunity();
  const listing = (state.marketplaceItems || []).find((l) => l.id === id);

  if (!listing) {
    return (
      <div className="text-center py-24">
        <Tag size={48} className="mx-auto mb-4 text-muted-foreground/30" />
        <p className="font-medium">Listing not found</p>
        <button onClick={() => navigate("/marketplace")} className="text-primary text-sm mt-2 hover:underline">
          Back to marketplace
        </button>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <button
        onClick={() => navigate("/marketplace")}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-all"
      >
        <ArrowLeft size={16} /> Back to Marketplace
      </button>

      {/* Image */}
      <div className="aspect-video bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl flex items-center justify-center border border-border">
        <Tag size={64} className="text-primary/20" />
      </div>

      {/* Details */}
      <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="bg-muted text-xs px-2 py-0.5 rounded-full">{listing.category}</span>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <MapPin size={12} /> {listing.location}
              </span>
            </div>
            <h1 className="text-2xl font-bold">{listing.title}</h1>
          </div>
          <p className="text-2xl font-bold text-primary">₦{typeof listing.price === 'number' ? listing.price.toLocaleString() : listing.price}</p>
        </div>

        <p className="text-muted-foreground leading-relaxed">{listing.description}</p>

        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs">
            {listing.userName.charAt(0)}
          </div>
          <span className="font-medium text-foreground">{listing.userName}</span>
          <span className="flex items-center gap-1"><Calendar size={14} /> {new Date(listing.timestamp).toLocaleDateString()}</span>
        </div>

        <div className="flex gap-3 pt-2">
          <button className="flex-1 bg-primary text-primary-foreground py-3 rounded-xl font-medium hover:opacity-90 transition-all flex items-center justify-center gap-2">
            <ChatCircle size={18} /> Contact Seller
          </button>
          <button className="p-3 border border-border rounded-xl hover:bg-muted transition-all">
            <Heart size={20} />
          </button>
          <button className="p-3 border border-border rounded-xl hover:bg-muted transition-all">
            <Share size={20} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}