import { useEffect, useState } from "react";
import { Phone, PhoneOff, PhoneForwarded, Clock } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";

const statusConfig: Record<string, { icon: any; class: string }> = {
  completed: { icon: PhoneForwarded, class: "text-success" },
  "no-answer": { icon: PhoneOff, class: "text-destructive" },
  "in-progress": { icon: Phone, class: "text-primary" },
  queued: { icon: Clock, class: "text-warning" },
  failed: { icon: PhoneOff, class: "text-destructive" },
};

const RecentCalls = () => {
  const [calls, setCalls] = useState<any[]>([]);

  const fetchCalls = async () => {
    const { data } = await supabase
      .from("calls")
      .select("*, candidates(name, role)")
      .order("created_at", { ascending: false })
      .limit(6);
    if (data) setCalls(data);
  };

  useEffect(() => {
    fetchCalls();
    const channel = supabase
      .channel("recent-calls")
      .on("postgres_changes", { event: "*", schema: "public", table: "calls" }, () => fetchCalls())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const formatDuration = (seconds: number) => {
    if (!seconds) return "0:00";
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const timeAgo = (date: string) => {
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins} min ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs} hr ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <div className="glass-card rounded-xl p-6 animate-slide-in" style={{ animationDelay: "480ms" }}>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-display font-semibold text-foreground text-lg">Recent Calls</h3>
          <p className="text-sm text-muted-foreground">Latest AI screening calls</p>
        </div>
      </div>

      <div className="space-y-3">
        {calls.map((call) => {
          const config = statusConfig[call.status] || statusConfig.queued;
          const StatusIcon = config.icon;
          const name = call.candidates?.name || "Unknown";
          const initials = name.split(" ").map((n: string) => n[0]).join("");

          return (
            <div
              key={call.id}
              className="flex items-center justify-between p-3 rounded-lg bg-secondary/40 hover:bg-secondary/70 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Avatar className="w-9 h-9">
                  <AvatarFallback className="bg-muted text-muted-foreground text-xs font-medium">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium text-foreground">{name}</p>
                  <p className="text-xs text-muted-foreground">{call.candidates?.role || "—"}</p>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="text-right hidden sm:block">
                  <p className="text-xs text-muted-foreground">{timeAgo(call.created_at)}</p>
                  <p className="text-xs text-muted-foreground">{formatDuration(call.duration_seconds)}</p>
                </div>
                {call.score !== null && call.score !== undefined && (
                  <span
                    className={`text-xs font-bold px-2 py-1 rounded-md ${
                      call.score >= 90
                        ? "bg-success/15 text-success"
                        : call.score >= 80
                        ? "bg-primary/15 text-primary"
                        : "bg-warning/15 text-warning"
                    }`}
                  >
                    {call.score}%
                  </span>
                )}
                <StatusIcon className={`w-4 h-4 ${config.class}`} />
              </div>
            </div>
          );
        })}
        {calls.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-6">No calls yet. Start your first AI screening call!</p>
        )}
      </div>
    </div>
  );
};

export default RecentCalls;
