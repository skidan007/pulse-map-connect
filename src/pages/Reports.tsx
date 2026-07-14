import { useState } from "react";
import { motion } from "framer-motion";
import { useCommunity, generateId, type Report, reportTypes } from "@/context/CommunityContext";
import { toast } from "sonner";
import { WarningCircle, MapPin, Plus, ThumbsUp, Check, X } from "@phosphor-icons/react";

const statusColors = {
  pending: "bg-destructive/10 text-destructive",
  "in-progress": "bg-warning/10 text-warning",
  resolved: "bg-success/10 text-success",
};

export default function Reports() {
  const { state, dispatch } = useCommunity();
  const { reports, user } = state;
  const [showForm, setShowForm] = useState(false);
  const [newReport, setNewReport] = useState({ type: "other" as Report["type"], title: "", description: "", location: "" });

  const handleSubmit = () => {
    if (!user) { toast.error("Sign in to submit a report"); return; }
    if (!newReport.title.trim() || !newReport.description.trim()) {
      toast.error("Please fill in required fields");
      return;
    }
    const report: Report = {
      id: generateId(),
      userId: user.id,
      type: newReport.type,
      title: newReport.title,
      description: newReport.description,
      location: newReport.location || user.neighborhood,
      lat: 6.5,
      lng: 3.4,
      image: "",
      status: "pending",
      upvotes: 0,
      timestamp: new Date().toISOString(),
    };
    dispatch({ type: "ADD_REPORT", payload: report });
    dispatch({ type: "ADD_NOTIFICATION", payload: {
      id: generateId(), type: "report", title: "Report Submitted",
      message: `"${report.title}" has been submitted successfully.`, timestamp: new Date().toISOString(), read: false,
    }});
    setNewReport({ type: "other", title: "", description: "", location: "" });
    setShowForm(false);
    toast.success("Report submitted! We'll look into it.");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Reports</h1>
          <p className="text-muted-foreground text-sm">Report issues in your neighborhood</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-primary text-primary-foreground px-4 py-2.5 rounded-xl font-medium text-sm hover:opacity-90 flex items-center gap-2 shadow-lg shadow-primary/25"
        >
          <Plus size={16} weight="bold" /> New Report
        </button>
      </div>

      {/* New Report Form */}
      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border rounded-2xl p-5 space-y-4"
        >
          <div className="flex gap-2 flex-wrap">
            {reportTypes.map((t) => (
              <button
                key={t.value}
                onClick={() => setNewReport({ ...newReport, type: t.value })}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  newReport.type === t.value ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <input
            placeholder="Report title"
            value={newReport.title}
            onChange={(e) => setNewReport({ ...newReport, title: e.target.value })}
            className="w-full bg-muted/50 border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
          <textarea
            placeholder="Describe the issue in detail..."
            value={newReport.description}
            onChange={(e) => setNewReport({ ...newReport, description: e.target.value })}
            rows={3}
            className="w-full bg-muted/50 border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
          />
          <input
            placeholder="Location (optional)"
            value={newReport.location}
            onChange={(e) => setNewReport({ ...newReport, location: e.target.value })}
            className="w-full bg-muted/50 border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
          <button onClick={handleSubmit} className="w-full bg-primary text-primary-foreground py-2.5 rounded-xl font-medium text-sm hover:opacity-90">
            Submit Report
          </button>
        </motion.div>
      )}

      {/* Reports List */}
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
            r.status === "in-progress" ? "bg-warning/10 text-warning" : "bg-destructive/10 text-destructive"
          }`}>
            <WarningCircle size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-medium text-sm">{r.title}</h3>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${statusColors[r.status]}`}>
                {r.status === "in-progress" ? "In Progress" : r.status.charAt(0).toUpperCase() + r.status.slice(1)}
              </span>
            </div>
            <p className="text-sm text-muted-foreground mt-0.5">{r.description}</p>
            <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><MapPin size={12} /> {r.location}</span>
              <span>{new Date(r.timestamp).toLocaleDateString()}</span>
            </div>
          </div>
          <div className="flex flex-col items-center gap-1">
            <button
              onClick={() => { dispatch({ type: "UPVOTE_REPORT", payload: r.id }); toast.success("Upvoted!"); }}
              className="flex flex-col items-center text-muted-foreground hover:text-primary transition-all"
            >
              <ThumbsUp size={18} />
              <span className="text-xs font-medium">{r.upvotes}</span>
            </button>
          </div>
        </motion.div>
      ))}
    </div>
  );
}