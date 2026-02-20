import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon: LucideIcon;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  className?: string;
}

export function StatCard({ 
  title, 
  value, 
  description, 
  icon: Icon, 
  trend,
  trendValue,
  className 
}: StatCardProps) {
  return (
    <Card className={cn("overflow-hidden hover:shadow-lg transition-all duration-300", className)}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <h3 className="text-2xl font-bold font-display tracking-tight">{value}</h3>
          </div>
          <div className={cn(
            "p-3 rounded-xl bg-primary/10 text-primary",
            trend === "up" && "bg-green-500/10 text-green-600",
            trend === "down" && "bg-red-500/10 text-red-600"
          )}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
        {(description || trendValue) && (
          <div className="mt-4 flex items-center text-xs">
            {trendValue && (
              <span className={cn(
                "font-medium mr-2",
                trend === "up" ? "text-green-600" : 
                trend === "down" ? "text-red-600" : "text-muted-foreground"
              )}>
                {trend === "up" ? "↑" : "↓"} {trendValue}
              </span>
            )}
            <span className="text-muted-foreground">{description}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
