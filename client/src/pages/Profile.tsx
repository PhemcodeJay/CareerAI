import { useState, useEffect } from "react";
import Shell from "@/components/layout/Shell";
import { useProfile, useUpdateProfile } from "@/hooks/use-profile";
import { useAuth } from "@/hooks/use-auth";
import { Loader2, Save, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Profile() {
  const { user: authUser } = useAuth();
  const { data: profile, isLoading } = useProfile();
  const { mutate: updateProfile, isPending: isUpdating } = useUpdateProfile();
  const { toast } = useToast();

  const [form, setForm] = useState({
    careerPath: "",
    minMatchThreshold: 0.75,
    resumeText: ""
  });

  useEffect(() => {
    if (profile) {
      setForm({
        careerPath: profile.careerPath || "",
        minMatchThreshold: profile.minMatchThreshold || 0.75,
        resumeText: profile.resumeText || ""
      });
    }
  }, [profile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(form, {
      onSuccess: () => {
        toast({ title: "Profile Updated", description: "Your preferences have been saved." });
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to update profile.", variant: "destructive" });
      }
    });
  };

  if (isLoading) return <Shell><Loader2 className="animate-spin" /></Shell>;

  return (
    <Shell>
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center gap-6">
          <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center text-primary text-4xl font-bold">
            {authUser?.firstName?.[0] || <User className="w-12 h-12" />}
          </div>
          <div>
            <h1 className="text-3xl font-display font-bold">{authUser?.firstName} {authUser?.lastName}</h1>
            <p className="text-muted-foreground">{authUser?.email}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="p-6 rounded-2xl bg-card border border-border shadow-sm space-y-6">
            <h3 className="text-xl font-bold border-b border-border pb-4">Career Preferences</h3>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">Target Role</label>
                <input
                  required
                  value={form.careerPath}
                  onChange={(e) => setForm({ ...form, careerPath: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-background border border-border focus:ring-2 focus:ring-primary/20 outline-none"
                  placeholder="e.g. Senior Frontend Engineer"
                />
                <p className="text-xs text-muted-foreground">We'll find jobs matching this title.</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Minimum Match Score</label>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={form.minMatchThreshold}
                    onChange={(e) => setForm({ ...form, minMatchThreshold: parseFloat(e.target.value) })}
                    className="flex-1 h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                  />
                  <span className="w-16 text-center font-mono font-bold">
                    {Math.round(form.minMatchThreshold * 100)}%
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">Only show jobs that match your resume at least this much.</p>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-card border border-border shadow-sm space-y-6">
            <h3 className="text-xl font-bold border-b border-border pb-4">Resume</h3>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Paste Resume Text</label>
              <textarea
                value={form.resumeText}
                onChange={(e) => setForm({ ...form, resumeText: e.target.value })}
                className="w-full h-96 p-4 rounded-xl bg-background border border-border resize-none font-mono text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                placeholder="Paste the full text of your resume here. We use this to tailor applications and generate interview questions."
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isUpdating}
              className="flex items-center gap-2 px-8 py-3 rounded-xl bg-primary text-primary-foreground font-bold shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
            >
              {isUpdating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </Shell>
  );
}
