import { useState } from "react";
import Shell from "@/components/layout/Shell";
import { useJobs, useRefreshJobs, useApplyJob, useUpdateJobStatus } from "@/hooks/use-jobs";
import { Loader2, RefreshCw, Briefcase, ExternalLink, Check, X, Filter } from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const statusColors: Record<string, string> = {
  "Not Applied": "bg-slate-100 text-slate-700",
  "Applied": "bg-blue-100 text-blue-700",
  "Interview": "bg-purple-100 text-purple-700",
  "Offer": "bg-green-100 text-green-700",
  "Rejected": "bg-red-100 text-red-700",
};

export default function Jobs() {
  const { data: jobs, isLoading } = useJobs();
  const { mutate: refreshJobs, isPending: isRefreshing } = useRefreshJobs();
  const { mutate: applyJob, isPending: isApplying } = useApplyJob();
  const { mutate: updateStatus } = useUpdateJobStatus();
  const { toast } = useToast();
  const [filter, setFilter] = useState("All");

  const filteredJobs = filter === "All" ? jobs : jobs?.filter(j => j.status === filter);

  const handleApply = (id: number) => {
    applyJob(id, {
      onSuccess: () => {
        toast({ title: "Application Created", description: "Tailored resume & cover letter generated!" });
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to apply.", variant: "destructive" });
      }
    });
  };

  const handleRefresh = () => {
    refreshJobs(undefined, {
      onSuccess: (data) => {
        toast({ title: "Jobs Refreshed", description: `Found ${data.count} new matches!` });
      }
    });
  };

  return (
    <Shell>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold">Jobs</h1>
            <p className="text-muted-foreground mt-2">AI-matched remote opportunities tailored to your profile.</p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-50"
          >
            {isRefreshing ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
            Refresh Jobs
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2">
          {["All", "Not Applied", "Applied", "Interview", "Offer", "Rejected"].map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap",
                filter === s ? "bg-foreground text-background" : "bg-card border border-border hover:bg-accent"
              )}
            >
              {s}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : filteredJobs?.length === 0 ? (
          <div className="text-center py-20">
            <Briefcase className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
            <h3 className="text-lg font-bold">No jobs found</h3>
            <p className="text-muted-foreground">Try refreshing to find new matches.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredJobs?.map((job) => (
              <motion.div
                key={job.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="group p-6 rounded-2xl bg-card border border-border shadow-sm hover:shadow-md transition-all"
              >
                <div className="flex flex-col md:flex-row justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-xl font-bold">{job.title}</h3>
                        <p className="text-muted-foreground font-medium">{job.company}</p>
                      </div>
                      <span className={cn("px-3 py-1 rounded-full text-xs font-semibold", statusColors[job.status])}>
                        {job.status}
                      </span>
                    </div>
                    
                    <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-500/10 text-green-700 border border-green-500/20">
                        <Check className="w-4 h-4" />
                        Match: {Math.round((job.matchScore || 0) * 100)}%
                      </div>
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent border border-border">
                        <Clock className="w-4 h-4" />
                        Found: {format(new Date(job.createdAt), "MMM d")}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-row md:flex-col justify-end gap-3 min-w-[140px]">
                    {job.status === "Not Applied" ? (
                      <button
                        onClick={() => handleApply(job.id)}
                        disabled={isApplying}
                        className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-primary text-white font-medium hover:bg-primary/90 transition-colors shadow-sm disabled:opacity-50"
                      >
                        {isApplying ? <Loader2 className="w-4 h-4 animate-spin" /> : "Apply with AI"}
                      </button>
                    ) : (
                      <select
                        value={job.status}
                        onChange={(e) => updateStatus({ id: job.id, status: e.target.value })}
                        className="px-4 py-2 rounded-lg bg-background border border-border text-sm font-medium focus:ring-2 focus:ring-primary/20 outline-none"
                      >
                        <option value="Applied">Applied</option>
                        <option value="Interview">Interview</option>
                        <option value="Offer">Offer</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </Shell>
  );
}

function Clock(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
