import Shell from "@/components/layout/Shell";
import { useStats } from "@/hooks/use-profile";
import { Loader2, TrendingUp, Users, CheckCircle, XCircle, Clock } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from "recharts";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#ef4444', '#f59e0b'];

const StatCard = ({ title, value, icon: Icon, trend, className }: any) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className={cn("p-6 rounded-2xl bg-card border border-border shadow-sm hover:shadow-md transition-shadow", className)}
  >
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <h3 className="text-3xl font-bold mt-2 font-display">{value}</h3>
      </div>
      <div className={cn("p-3 rounded-xl", className ? "bg-white/20" : "bg-primary/10")}>
        <Icon className={cn("w-6 h-6", className ? "text-white" : "text-primary")} />
      </div>
    </div>
    {trend && (
      <div className="mt-4 flex items-center gap-1 text-sm text-green-600 font-medium">
        <TrendingUp className="w-4 h-4" />
        <span>{trend}</span>
      </div>
    )}
  </motion.div>
);

export default function Dashboard() {
  const { data: stats, isLoading } = useStats();

  if (isLoading) {
    return (
      <Shell>
        <div className="h-[80vh] flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Shell>
    );
  }

  const pieData = [
    { name: 'Not Applied', value: stats?.statusCounts['Not Applied'] || 0 },
    { name: 'Applied', value: stats?.statusCounts['Applied'] || 0 },
    { name: 'Interview', value: stats?.statusCounts['Interview'] || 0 },
    { name: 'Rejected', value: stats?.statusCounts['Rejected'] || 0 },
    { name: 'Offer', value: stats?.statusCounts['Offer'] || 0 },
  ].filter(d => d.value > 0);

  return (
    <Shell>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-2">Welcome back! Here's an overview of your job search progress.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard 
            title="Total Applications" 
            value={stats?.applied} 
            icon={Users} 
            className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-transparent"
          />
          <StatCard 
            title="Interviews" 
            value={stats?.interviews} 
            icon={Clock}
            className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-transparent"
          />
          <StatCard 
            title="Offers" 
            value={stats?.offers} 
            icon={CheckCircle}
            className="bg-gradient-to-br from-green-500 to-green-600 text-white border-transparent"
          />
          <StatCard 
            title="Avg Match Score" 
            value={`${Math.round((stats?.avgMatch || 0) * 100)}%`} 
            icon={TrendingUp} 
          />
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="p-6 rounded-2xl bg-card border border-border shadow-sm">
            <h3 className="text-lg font-bold mb-6">Application Status</h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    fill="#8884d8"
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-card border border-border shadow-sm">
            <h3 className="text-lg font-bold mb-6">Recent Activity</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 rounded-xl bg-accent/50 border border-border/50">
                <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-medium">Applied to Senior Engineer at TechCorp</p>
                  <p className="text-xs text-muted-foreground">2 hours ago</p>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 rounded-xl bg-accent/50 border border-border/50">
                <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-medium">Interview scheduled with Startup Inc</p>
                  <p className="text-xs text-muted-foreground">Yesterday</p>
                </div>
              </div>
              {/* More placeholder items or mapped from real history */}
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}
