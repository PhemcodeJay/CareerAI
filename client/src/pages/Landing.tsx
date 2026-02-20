import { Link } from "wouter";
import { ArrowRight, CheckCircle, Brain, Target, MessageCircle, Briefcase } from "lucide-react";
import { motion } from "framer-motion";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <nav className="border-b border-border/40 backdrop-blur-md fixed w-full z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight">CareerAI</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="/api/login" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Sign in</a>
            <a href="/api/login" className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/25">
              Get Started
            </a>
          </div>
        </div>
      </nav>

      <main className="flex-1 pt-32 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-5xl lg:text-6xl font-display font-extrabold tracking-tight leading-tight">
                Accelerate your <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-400">career growth</span> with AI.
              </h1>
              <p className="mt-6 text-xl text-muted-foreground leading-relaxed">
                Your personal AI career coach. Optimize resumes, practice interviews, and automate networking—all in one intelligent platform.
              </p>
              
              <div className="mt-10 flex flex-col sm:flex-row gap-4">
                <a href="/api/login" className="inline-flex items-center justify-center px-8 py-4 rounded-xl bg-primary text-white font-semibold text-lg hover:bg-primary/90 transition-all shadow-xl shadow-primary/25 hover:-translate-y-1">
                  Start Your Journey
                  <ArrowRight className="ml-2 w-5 h-5" />
                </a>
                <a href="#features" className="inline-flex items-center justify-center px-8 py-4 rounded-xl bg-card border border-border text-foreground font-semibold text-lg hover:bg-accent hover:text-accent-foreground transition-all">
                  View Features
                </a>
              </div>

              <div className="mt-10 flex items-center gap-8 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>ATS-Optimized Resumes</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>AI Mock Interviews</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Smart Networking</span>
                </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="relative"
            >
              <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 to-purple-400/20 rounded-3xl blur-3xl -z-10" />
              <div className="bg-card border border-border rounded-2xl shadow-2xl overflow-hidden">
                {/* Abstract UI Representation */}
                <div className="p-6 border-b border-border bg-muted/30 flex items-center gap-4">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-400" />
                    <div className="w-3 h-3 rounded-full bg-yellow-400" />
                    <div className="w-3 h-3 rounded-full bg-green-400" />
                  </div>
                </div>
                <div className="p-8 space-y-6">
                  <div className="flex items-center gap-4 p-4 rounded-xl bg-primary/5 border border-primary/10">
                    <div className="p-3 rounded-lg bg-primary/10 text-primary">
                      <Target className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">Match Score: 92%</h3>
                      <p className="text-sm text-muted-foreground">Your resume is perfectly tailored for this role.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 p-4 rounded-xl bg-purple-500/5 border border-purple-500/10">
                    <div className="p-3 rounded-lg bg-purple-500/10 text-purple-600">
                      <Brain className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">Interview Feedback</h3>
                      <p className="text-sm text-muted-foreground">Great structure, try adding more specific metrics.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 p-4 rounded-xl bg-blue-500/5 border border-blue-500/10">
                    <div className="p-3 rounded-lg bg-blue-500/10 text-blue-600">
                      <MessageCircle className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">Networking Draft</h3>
                      <p className="text-sm text-muted-foreground">Generated personalized outreach for Hiring Manager.</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}
