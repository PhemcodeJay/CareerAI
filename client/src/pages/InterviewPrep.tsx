import { useState } from "react";
import Shell from "@/components/layout/Shell";
import { useJobs } from "@/hooks/use-jobs";
import { useGenerateQuestions, useSubmitAnswer, useInterviews } from "@/hooks/use-interviews";
import { Loader2, Mic, Play, Send, ChevronRight, CheckCircle, Brain } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function InterviewPrep() {
  const { data: jobs } = useJobs();
  const { mutate: generateQuestions, isPending: isGenerating } = useGenerateQuestions();
  const { mutate: submitAnswer, isPending: isEvaluating } = useSubmitAnswer();
  const { data: history } = useInterviews();
  
  const [selectedJob, setSelectedJob] = useState<number | undefined>();
  const [questions, setQuestions] = useState<string[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<{ score: number; text: string } | null>(null);

  const handleStart = () => {
    generateQuestions(selectedJob, {
      onSuccess: (data) => {
        setQuestions(data.questions);
        setCurrentQuestionIndex(0);
        setFeedback(null);
        setAnswer("");
      }
    });
  };

  const handleSubmit = () => {
    if (!answer.trim()) return;
    submitAnswer({
      jobId: selectedJob,
      question: questions[currentQuestionIndex],
      answer
    }, {
      onSuccess: (data) => {
        setFeedback({ score: data.score, text: data.feedback });
      }
    });
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setFeedback(null);
      setAnswer("");
    }
  };

  return (
    <Shell>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold">Interview Prep</h1>
          <p className="text-muted-foreground mt-2">Practice with AI-generated questions tailored to your target roles.</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {!questions.length ? (
              <div className="p-8 rounded-2xl bg-card border border-border text-center shadow-sm">
                <Brain className="w-16 h-16 mx-auto text-primary/20 mb-6" />
                <h3 className="text-xl font-bold mb-2">Start a Practice Session</h3>
                <p className="text-muted-foreground mb-8">Select a job to get specific technical and behavioral questions.</p>
                
                <div className="max-w-xs mx-auto space-y-4">
                  <select 
                    className="w-full px-4 py-3 rounded-xl bg-background border border-border"
                    value={selectedJob || ""}
                    onChange={(e) => setSelectedJob(e.target.value ? Number(e.target.value) : undefined)}
                  >
                    <option value="">General Practice (No specific job)</option>
                    {jobs?.map(j => (
                      <option key={j.id} value={j.id}>{j.title} at {j.company}</option>
                    ))}
                  </select>
                  
                  <button
                    onClick={handleStart}
                    disabled={isGenerating}
                    className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
                  >
                    {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5" />}
                    Generate Questions
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="p-6 rounded-2xl bg-card border border-border shadow-sm">
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-sm font-medium text-muted-foreground">Question {currentQuestionIndex + 1} of {questions.length}</span>
                    <button onClick={() => setQuestions([])} className="text-sm text-muted-foreground hover:text-foreground">End Session</button>
                  </div>
                  
                  <h3 className="text-xl font-bold leading-relaxed mb-8">{questions[currentQuestionIndex]}</h3>
                  
                  {!feedback ? (
                    <div className="space-y-4">
                      <textarea
                        value={answer}
                        onChange={(e) => setAnswer(e.target.value)}
                        placeholder="Type your answer here..."
                        className="w-full h-40 p-4 rounded-xl bg-background border border-border resize-none focus:ring-2 focus:ring-primary/20 outline-none"
                      />
                      <button
                        onClick={handleSubmit}
                        disabled={isEvaluating || !answer.trim()}
                        className="flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold disabled:opacity-50"
                      >
                        {isEvaluating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                        Submit Answer
                      </button>
                    </div>
                  ) : (
                    <div className="animate-in space-y-6">
                      <div className={cn(
                        "p-6 rounded-xl border",
                        feedback.score >= 7 ? "bg-green-500/10 border-green-500/20" : "bg-yellow-500/10 border-yellow-500/20"
                      )}>
                        <div className="flex items-center gap-4 mb-4">
                          <div className={cn(
                            "w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg",
                            feedback.score >= 7 ? "bg-green-500 text-white" : "bg-yellow-500 text-white"
                          )}>
                            {feedback.score}
                          </div>
                          <div>
                            <h4 className="font-bold">AI Feedback</h4>
                            <p className="text-sm text-muted-foreground">Based on clarity, depth, and relevance.</p>
                          </div>
                        </div>
                        <p className="text-foreground/80 leading-relaxed">{feedback.text}</p>
                      </div>
                      
                      <button
                        onClick={nextQuestion}
                        className="flex items-center gap-2 px-6 py-3 rounded-xl bg-secondary text-secondary-foreground font-semibold hover:bg-secondary/80"
                      >
                        Next Question <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <h3 className="font-bold text-lg">Past Sessions</h3>
            <div className="space-y-4">
              {history?.slice(0, 5).map((session) => (
                <div key={session.id} className="p-4 rounded-xl bg-card border border-border text-sm">
                  <div className="flex justify-between items-start gap-4 mb-2">
                    <p className="font-medium line-clamp-2">{session.question}</p>
                    <span className={cn(
                      "px-2 py-1 rounded text-xs font-bold",
                      (session.score || 0) >= 7 ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                    )}>
                      {session.score}/10
                    </span>
                  </div>
                  <p className="text-muted-foreground text-xs line-clamp-1">{new Date(session.createdAt).toLocaleDateString()}</p>
                </div>
              ))}
              {!history?.length && (
                <p className="text-muted-foreground text-sm">No history yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}
