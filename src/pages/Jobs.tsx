import { useState } from "react";
import { motion } from "framer-motion";
import { useCommunity, generateId, type Job } from "@/context/CommunityContext";
import { toast } from "sonner";
import { Briefcase, MapPin, Plus, MagnifyingGlass, CurrencyNgn, Clock, Calendar } from "@phosphor-icons/react";

const categories = ["All", "Full-time", "Part-time", "Contract", "Freelance", "Internship", "Volunteer"];

export default function Jobs() {
  const { state, dispatch } = useCommunity();
  const { jobs, user } = state;
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", company: "", type: "Full-time", location: "", salary: "", description: "" });

  const filtered = (jobs || []).filter((j) => {
    if (category !== "All" && j.type !== category) return false;
    if (search && !j.title.toLowerCase().includes(search.toLowerCase()) && !(j.company || '').toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleCreateJob = () => {
    if (!user) { toast.error("Sign in to post a job"); return; }
    if (!form.title.trim() || !form.company.trim()) { toast.error("Title and company are required"); return; }
    const job: Job = {
      id: generateId(),
      userId: user.id,
      posterName: user.name,
      title: form.title,
      company: form.company,
      type: form.type as Job["type"],
      location: form.location || user.neighborhood,
      salary: form.salary || "Negotiable",
      description: form.description,
      postedBy: user.name,
      timestamp: new Date().toISOString(),
      status: "open",
      applicants: 0,
      category: "",
      remote: false,
      urgent: false,
    };
    dispatch({ type: "ADD_JOB", payload: job });
    setForm({ title: "", company: "", type: "Full-time", location: "", salary: "", description: "" });
    setShowForm(false);
    toast.success("Job posted!");
  };

  const handleApply = (jobId: string) => {
    if (!user) { toast.error("Sign in to apply"); return; }
    dispatch({ type: "APPLY_JOB", payload: jobId });
    toast.success("Application submitted!");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Jobs</h1>
          <p className="text-muted-foreground text-sm">Find work in your community</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-primary text-primary-foreground px-4 py-2.5 rounded-xl font-medium text-sm hover:opacity-90 flex items-center gap-2 shadow-lg shadow-primary/25"
        >
          <Plus size={16} weight="bold" /> Post Job
        </button>
      </div>

      <div className="space-y-3">
        <div className="relative">
          <MagnifyingGlass size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search jobs..."
            className="w-full bg-card border border-border rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`shrink-0 px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${
                category === c ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-card border border-border rounded-2xl p-5 space-y-3">
          <input placeholder="Job title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full bg-muted/50 border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          <input placeholder="Company name" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="w-full bg-muted/50 border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          <div className="grid grid-cols-2 gap-3">
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full bg-muted/50 border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
              {categories.filter((c) => c !== "All").map((c) => (<option key={c} value={c}>{c}</option>))}
            </select>
            <input placeholder="Salary (e.g. ₦150k)" value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} className="w-full bg-muted/50 border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
          <textarea placeholder="Job description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="w-full bg-muted/50 border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
          <button onClick={handleCreateJob} className="w-full bg-primary text-primary-foreground py-2.5 rounded-xl font-medium text-sm hover:opacity-90">Post Job</button>
        </motion.div>
      )}

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Briefcase size={48} className="mx-auto mb-4 opacity-30" />
          <p className="font-medium">No jobs posted yet</p>
          <p className="text-sm">Post a job opportunity for your community</p>
        </div>
      ) : (
        filtered.map((j, i) => (
          <motion.div
            key={j.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-card border border-border rounded-2xl p-5 hover:shadow-md transition-all"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent/20 to-primary/20 flex items-center justify-center text-accent font-bold shrink-0">
                  {(j.company || j.posterName || '?').charAt(0)}
                </div>
                <div>
                  <h3 className="font-semibold">{j.title}</h3>
                  <p className="text-sm text-muted-foreground">{j.company || j.posterName}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground flex-wrap">
                    <span className="flex items-center gap-1"><Briefcase size={12} /> {j.type}</span>
                    <span className="flex items-center gap-1"><MapPin size={12} /> {j.location}</span>
                    <span className="flex items-center gap-1"><CurrencyNgn size={12} /> {j.salary}</span>
                  </div>
                </div>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium shrink-0 ${
                j.status === "open" ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"
              }`}>
                {(j.status === "open" || !j.status) ? "Open" : "Closed"}
              </span>
            </div>
            {j.description && <p className="text-sm text-muted-foreground mt-3">{j.description}</p>}
            <div className="flex items-center justify-between mt-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Calendar size={12} /> {new Date(j.timestamp).toLocaleDateString()}</span>
                <span>{j.applicants} applicants</span>
              </div>
              {(j.status === "open" || !j.status) && (
                <button
                  onClick={() => handleApply(j.id)}
                  className="bg-primary text-primary-foreground px-5 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-all"
                >
                  Apply Now
                </button>
              )}
            </div>
          </motion.div>
        ))
      )}
    </div>
  );
}