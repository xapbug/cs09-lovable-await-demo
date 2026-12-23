import { useEffect, useState } from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import DashboardHeader from "@/components/DashboardHeader";
import { supabase } from "@/integrations/supabase/client";
import { BarChart3, Phone, Users, TrendingUp } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
  LineChart, Line, Area, AreaChart,
} from "recharts";

const COLORS = [
  "hsl(172, 66%, 50%)", // primary
  "hsl(272, 60%, 58%)", // accent
  "hsl(152, 60%, 48%)", // success
  "hsl(38, 92%, 60%)",  // warning
  "hsl(0, 72%, 55%)",   // destructive
];

const Analytics = () => {
  const [stats, setStats] = useState({ totalCalls: 0, totalCandidates: 0, avgScore: 0, completedCalls: 0 });
  const [scoreDistribution, setScoreDistribution] = useState<any[]>([]);
  const [statusBreakdown, setStatusBreakdown] = useState<any[]>([]);
  const [callsOverTime, setCallsOverTime] = useState<any[]>([]);
  const [campaignPerformance, setCampaignPerformance] = useState<any[]>([]);
  const [candidateStatus, setCandidateStatus] = useState<any[]>([]);

  useEffect(() => {
    const fetchAll = async () => {
      const [callsRes, candidatesRes, campaignsRes] = await Promise.all([
        supabase.from("calls").select("*"),
        supabase.from("candidates").select("*"),
        supabase.from("campaigns").select("*"),
      ]);
      const calls = callsRes.data || [];
      const candidates = candidatesRes.data || [];
      const campaigns = campaignsRes.data || [];

      const completed = calls.filter(c => c.status === "completed");
      const scores = completed.filter(c => c.score).map(c => Number(c.score));
      const avg = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

      setStats({ totalCalls: calls.length, totalCandidates: candidates.length, avgScore: avg, completedCalls: completed.length });

      // Score distribution buckets
      const buckets = [
        { range: "0-59", min: 0, max: 59, count: 0 },
        { range: "60-69", min: 60, max: 69, count: 0 },
        { range: "70-79", min: 70, max: 79, count: 0 },
        { range: "80-89", min: 80, max: 89, count: 0 },
        { range: "90-100", min: 90, max: 100, count: 0 },
      ];
      scores.forEach(s => {
        const bucket = buckets.find(b => s >= b.min && s <= b.max);
        if (bucket) bucket.count++;
      });
      setScoreDistribution(buckets.map(b => ({ name: b.range, count: b.count })));

      // Call status breakdown
      const statusMap: Record<string, number> = {};
      calls.forEach(c => { statusMap[c.status] = (statusMap[c.status] || 0) + 1; });
      setStatusBreakdown(Object.entries(statusMap).map(([name, value]) => ({ name, value })));

      // Calls over time (last 7 days)
      const days: Record<string, number> = {};
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const key = d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
        days[key] = 0;
      }
      calls.forEach(c => {
        const d = new Date(c.created_at);
        const key = d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
        if (key in days) days[key]++;
      });
      setCallsOverTime(Object.entries(days).map(([date, count]) => ({ date, calls: count })));

      // Campaign performance
      setCampaignPerformance(campaigns.map(c => ({
        name: c.name.length > 15 ? c.name.slice(0, 15) + "…" : c.name,
        completed: c.completed_calls || 0,
        total: c.total_candidates || 0,
      })));

      // Candidate status
      const candStatus: Record<string, number> = {};
      candidates.forEach(c => { candStatus[c.status] = (candStatus[c.status] || 0) + 1; });
      setCandidateStatus(Object.entries(candStatus).map(([name, value]) => ({ name, value })));
    };
    fetchAll();
  }, []);

  const cards = [
    { icon: Phone, label: "Total Calls", value: stats.totalCalls, color: "text-primary" },
    { icon: Users, label: "Total Candidates", value: stats.totalCandidates, color: "text-accent" },
    { icon: TrendingUp, label: "Avg Score", value: `${stats.avgScore}%`, color: "text-success" },
    { icon: BarChart3, label: "Completed Calls", value: stats.completedCalls, color: "text-warning" },
  ];

  const tooltipStyle = {
    contentStyle: { background: "hsl(228, 14%, 12%)", border: "1px solid hsl(228, 12%, 18%)", borderRadius: "8px", color: "hsl(210, 20%, 92%)" },
    labelStyle: { color: "hsl(210, 20%, 92%)" },
    itemStyle: { color: "hsl(210, 20%, 92%)" },
  };

  return (
    <div className="min-h-screen bg-background flex">
      <DashboardSidebar />
      <div className="flex-1 ml-64">
        <DashboardHeader />
        <main className="p-6 space-y-6">
          <h2 className="font-display text-2xl font-bold text-foreground">Analytics</h2>

          {/* Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {cards.map(card => (
              <div key={card.label} className="glass-card rounded-xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <card.icon className={`w-5 h-5 ${card.color}`} />
                  <span className="text-sm text-muted-foreground">{card.label}</span>
                </div>
                <p className="text-3xl font-display font-bold text-foreground">{card.value}</p>
              </div>
            ))}
          </div>

          {/* Row 1: Calls Over Time + Call Status */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 glass-card rounded-xl p-6">
              <h3 className="font-display font-semibold text-foreground mb-4">Calls Over Time</h3>
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={callsOverTime}>
                  <defs>
                    <linearGradient id="callGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(172, 66%, 50%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(172, 66%, 50%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(228, 12%, 18%)" />
                  <XAxis dataKey="date" tick={{ fill: "hsl(215, 12%, 55%)", fontSize: 12 }} />
                  <YAxis tick={{ fill: "hsl(215, 12%, 55%)", fontSize: 12 }} allowDecimals={false} />
                  <Tooltip {...tooltipStyle} />
                  <Area type="monotone" dataKey="calls" stroke="hsl(172, 66%, 50%)" fill="url(#callGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="glass-card rounded-xl p-6">
              <h3 className="font-display font-semibold text-foreground mb-4">Call Status</h3>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={statusBreakdown} cx="50%" cy="50%" innerRadius={50} outerRadius={90} paddingAngle={4} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {statusBreakdown.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip {...tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Row 2: Score Distribution + Candidate Status */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-card rounded-xl p-6">
              <h3 className="font-display font-semibold text-foreground mb-4">Score Distribution</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={scoreDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(228, 12%, 18%)" />
                  <XAxis dataKey="name" tick={{ fill: "hsl(215, 12%, 55%)", fontSize: 12 }} />
                  <YAxis tick={{ fill: "hsl(215, 12%, 55%)", fontSize: 12 }} allowDecimals={false} />
                  <Tooltip {...tooltipStyle} />
                  <Bar dataKey="count" fill="hsl(272, 60%, 58%)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="glass-card rounded-xl p-6">
              <h3 className="font-display font-semibold text-foreground mb-4">Candidate Status</h3>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={candidateStatus} cx="50%" cy="50%" outerRadius={90} paddingAngle={4} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                    {candidateStatus.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip {...tooltipStyle} />
                  <Legend wrapperStyle={{ color: "hsl(215, 12%, 55%)" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Row 3: Campaign Performance */}
          <div className="glass-card rounded-xl p-6">
            <h3 className="font-display font-semibold text-foreground mb-4">Campaign Performance</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={campaignPerformance} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(228, 12%, 18%)" />
                <XAxis type="number" tick={{ fill: "hsl(215, 12%, 55%)", fontSize: 12 }} />
                <YAxis dataKey="name" type="category" width={120} tick={{ fill: "hsl(215, 12%, 55%)", fontSize: 12 }} />
                <Tooltip {...tooltipStyle} />
                <Legend wrapperStyle={{ color: "hsl(215, 12%, 55%)" }} />
                <Bar dataKey="completed" name="Completed" fill="hsl(152, 60%, 48%)" radius={[0, 6, 6, 0]} />
                <Bar dataKey="total" name="Total Target" fill="hsl(228, 12%, 28%)" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Analytics;
