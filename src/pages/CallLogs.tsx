import { useEffect, useState } from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import DashboardHeader from "@/components/DashboardHeader";
import { supabase } from "@/integrations/supabase/client";
import { Phone, PhoneOff, PhoneForwarded, Clock, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import CallButton from "@/components/CallButton";
import { toast } from "sonner";

const statusIcons: Record<string, any> = {
  completed: PhoneForwarded,
  "no-answer": PhoneOff,
  "in-progress": Phone,
  queued: Clock,
  failed: PhoneOff,
};

const CallLogs = () => {
  const [calls, setCalls] = useState<any[]>([]);

  const fetchCalls = async () => {
    const { data } = await supabase
      .from("calls")
      .select("*, candidates(name, role)")
      .order("created_at", { ascending: false });
    if (data) setCalls(data);
  };

  useEffect(() => {
    fetchCalls();
    const channel = supabase
      .channel("calls-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "calls" }, () => fetchCalls())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this call record?")) return;
    // Delete transcripts first, then call
    await supabase.from("transcripts").delete().eq("call_id", id);
    const { error } = await supabase.from("calls").delete().eq("id", id);
    if (error) toast.error("Failed to delete");
    else { toast.success("Call deleted"); await fetchCalls(); }
  };

  const formatDuration = (seconds: number) => {
    if (!seconds) return "0:00";
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen bg-background flex">
      <DashboardSidebar />
      <div className="flex-1 ml-64">
        <DashboardHeader />
        <main className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-foreground">Call Logs</h2>
              <p className="text-sm text-muted-foreground">{calls.length} total calls</p>
            </div>
            <CallButton />
          </div>

          <div className="glass-card rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 font-medium text-muted-foreground">Candidate</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Duration</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Score</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {calls.map(call => {
                  const Icon = statusIcons[call.status] || Clock;
                  return (
                    <tr key={call.id} className="border-b border-border/50 hover:bg-secondary/30 transition-colors">
                      <td className="p-4">
                        <p className="font-medium text-foreground">{call.candidates?.name || "Unknown"}</p>
                        <p className="text-xs text-muted-foreground">{call.candidates?.role || "—"}</p>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Icon className={`w-4 h-4 ${call.status === "completed" ? "text-success" : call.status === "in-progress" ? "text-primary" : "text-muted-foreground"}`} />
                          <Badge variant="secondary">{call.status}</Badge>
                        </div>
                      </td>
                      <td className="p-4 text-muted-foreground">{formatDuration(call.duration_seconds)}</td>
                      <td className="p-4">
                        {call.score ? (
                          <span className={`text-xs font-bold px-2 py-1 rounded-md ${call.score >= 90 ? "bg-success/15 text-success" : call.score >= 80 ? "bg-primary/15 text-primary" : "bg-warning/15 text-warning"}`}>
                            {call.score}%
                          </span>
                        ) : "—"}
                      </td>
                      <td className="p-4 text-muted-foreground">{new Date(call.created_at).toLocaleString()}</td>
                      <td className="p-4 text-right">
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(call.id)} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
                {calls.length === 0 && (
                  <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">No calls yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  );
};

export default CallLogs;
