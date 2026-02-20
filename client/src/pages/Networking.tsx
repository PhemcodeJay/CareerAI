import { useState } from "react";
import Shell from "@/components/layout/Shell";
import { useNetworkingMessages, useGenerateMessage, useSaveMessage } from "@/hooks/use-networking";
import { Loader2, Copy, Sparkles, MessageSquare } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function Networking() {
  const { data: messages } = useNetworkingMessages();
  const { mutate: generate, isPending: isGenerating } = useGenerateMessage();
  const { mutate: save } = useSaveMessage();
  const { toast } = useToast();

  const [form, setForm] = useState({
    recruiterName: "",
    company: "",
    jobTitle: "",
    type: "outreach" as const
  });
  const [generatedMessage, setGeneratedMessage] = useState("");

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    generate(form, {
      onSuccess: (data) => {
        setGeneratedMessage(data.message);
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to generate message.", variant: "destructive" });
      }
    });
  };

  const handleSave = () => {
    save({ ...form, message: generatedMessage }, {
      onSuccess: () => {
        toast({ title: "Saved", description: "Message saved to history." });
        setGeneratedMessage("");
        setForm({ recruiterName: "", company: "", jobTitle: "", type: "outreach" });
      }
    });
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedMessage);
    toast({ title: "Copied", description: "Message copied to clipboard." });
  };

  return (
    <Shell>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold">Networking Assistant</h1>
          <p className="text-muted-foreground mt-2">Draft the perfect outreach messages using AI.</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="p-6 rounded-2xl bg-card border border-border shadow-sm h-fit">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Generator
            </h3>
            
            <form onSubmit={handleGenerate} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Recruiter Name</label>
                  <input
                    required
                    value={form.recruiterName}
                    onChange={(e) => setForm({ ...form, recruiterName: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl bg-background border border-border focus:ring-2 focus:ring-primary/20 outline-none"
                    placeholder="Jane Doe"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Company</label>
                  <input
                    required
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl bg-background border border-border focus:ring-2 focus:ring-primary/20 outline-none"
                    placeholder="Acme Inc"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Target Job Title</label>
                <input
                  required
                  value={form.jobTitle}
                  onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl bg-background border border-border focus:ring-2 focus:ring-primary/20 outline-none"
                  placeholder="Senior Product Designer"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Message Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {['outreach', 'followup', 'referral'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setForm({ ...form, type: t as any })}
                      className={cn(
                        "px-3 py-2 rounded-lg text-sm font-medium transition-colors capitalize",
                        form.type === t 
                          ? "bg-primary text-primary-foreground" 
                          : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={isGenerating}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 mt-6"
              >
                {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : "Generate Draft"}
              </button>
            </form>
          </div>

          <div className="space-y-6">
            {generatedMessage ? (
              <div className="animate-in p-6 rounded-2xl bg-gradient-to-br from-primary/5 to-purple-500/5 border border-primary/10">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-lg">AI Draft</h3>
                  <div className="flex gap-2">
                    <button onClick={copyToClipboard} className="p-2 hover:bg-white/50 rounded-lg text-muted-foreground hover:text-foreground">
                      <Copy className="w-5 h-5" />
                    </button>
                    <button onClick={handleSave} className="px-3 py-1.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium">
                      Save
                    </button>
                  </div>
                </div>
                <div className="p-4 bg-white/80 rounded-xl whitespace-pre-wrap text-sm leading-relaxed border border-white/40">
                  {generatedMessage}
                </div>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center p-12 border-2 border-dashed border-border rounded-2xl text-muted-foreground text-center">
                <div>
                  <Sparkles className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p>Fill out the form to generate a high-converting message.</p>
                </div>
              </div>
            )}

            <div className="space-y-4">
              <h3 className="font-bold text-lg">Saved Messages</h3>
              {messages?.map((msg) => (
                <div key={msg.id} className="p-4 rounded-xl bg-card border border-border shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold">{msg.recruiterName} <span className="text-muted-foreground font-normal">at {msg.company}</span></h4>
                    <span className="text-xs text-muted-foreground">{new Date(msg.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">{msg.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}
