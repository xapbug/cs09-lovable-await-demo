import { useEffect, useState } from "react";
import { Users, Megaphone, Phone, TrendingUp, ArrowUpRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const colorMap = {
  primary: "text-primary bg-primary/10",
  accent: "text-accent bg-accent/10",
  success: "text-success bg-success/10",
  warning: "text-warning bg-warning/10",
};

const StatsCards = () => {
  const [stats, setStats] = useState([
    { label: "Total Candidates", value: "0", icon: Users, color: "primary" as const },
    { label: "Active Campaigns", value: "0", icon: Megaphone, color: "accent" as const },
    { label: "Calls Made", value: "0", icon: Phone, color: "success" as const },
    { label: "Avg Score", value: "0%", icon: TrendingUp, color: "warning" as const },
  ]);

  useEffect(() => {
    const fetchStats = async () => {
      const [candidatesRes, campaignsRes, callsRes] = await Promise.all([
        supabase.from("candidates").select("id", { count: "exact", head: true }),
        supabase.from("campaigns").select("id", { count: "exact", head: true }),
        supabase.from("calls").select("*"),
      ]);

      const calls = callsRes.data || [];
      const completed = calls.filter(c => c.status === "completed" && c.score);
      const avgScore = completed.length > 0
        ? Math.round(completed.reduce((a, c) => a + Number(c.score), 0) / completed.length)
        : 0;

      setStats([
        { label: "Total Candidates", value: String(candidatesRes.count || 0), icon: Users, color: "primary" },
        { label: "Active Campaigns", value: String(campaignsRes.count || 0), icon: Megaphone, color: "accent" },
        { label: "Calls Made", value: String(calls.length), icon: Phone, color: "success" },
        { label: "Avg Score", value: `${avgScore}%`, icon: TrendingUp, color: "warning" },
      ]);
    };
    fetchStats();
  }, []);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, i) => (
        <div
          key={stat.label}
          className="glass-card rounded-xl p-5 animate-slide-in"
          style={{ animationDelay: `${i * 80}ms` }}
        >
          <div className="flex items-start justify-between">
            <div className={`p-2.5 rounded-lg ${colorMap[stat.color as keyof typeof colorMap]}`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <span className="flex items-center gap-0.5 text-xs font-medium text-success">
              <ArrowUpRight className="w-3 h-3" />
              Live
            </span>
          </div>
          <p className="mt-4 text-2xl font-display font-bold text-foreground">{stat.value}</p>
          <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
        </div>
      ))}
    </div>
  );
};

export default StatsCards;
