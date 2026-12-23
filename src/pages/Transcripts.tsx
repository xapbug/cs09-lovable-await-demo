import { useEffect, useState } from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import DashboardHeader from "@/components/DashboardHeader";
import { supabase } from "@/integrations/supabase/client";
import { MessageSquare } from "lucide-react";

const Transcripts = () => {
  const [calls, setCalls] = useState<any[]>([]);
  const [selectedCall, setSelectedCall] = useState<string | null>(null);
  const [transcripts, setTranscripts] = useState<any[]>([]);

  useEffect(() => {
    const fetchCalls = async () => {
      const { data } = await supabase.from("calls").select("*, candidates(name)").eq("status", "completed").order("created_at", { ascending: false });
      if (data) setCalls(data);
    };
    fetchCalls();
  }, []);

  useEffect(() => {
    if (!selectedCall) return;
    const fetchTranscripts = async () => {
      const { data } = await supabase.from("transcripts").select("*").eq("call_id", selectedCall).order("timestamp_ms", { ascending: true });
      if (data) setTranscripts(data);
    };
    fetchTranscripts();
  }, [selectedCall]);

  return (
    <div className="min-h-screen bg-background flex">
      <DashboardSidebar />
      <div className="flex-1 ml-64">
        <DashboardHeader />
        <main className="p-6 space-y-6">
          <h2 className="font-display text-2xl font-bold text-foreground">Transcripts</h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="glass-card rounded-xl p-4 space-y-2 max-h-[70vh] overflow-y-auto">
              <p className="text-xs text-muted-foreground font-medium mb-2">Completed Calls</p>
              {calls.map(call => (
                <button
                  key={call.id}
                  onClick={() => setSelectedCall(call.id)}
                  className={`w-full text-left p-3 rounded-lg text-sm transition-colors ${selectedCall === call.id ? "bg-primary/10 text-primary" : "hover:bg-secondary/50 text-foreground"}`}
                >
                  <p className="font-medium">{call.candidates?.name || "Unknown"}</p>
                  <p className="text-xs text-muted-foreground">{new Date(call.created_at).toLocaleString()}</p>
                </button>
              ))}
              {calls.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">No completed calls yet</p>}
            </div>
            <div className="lg:col-span-2 glass-card rounded-xl p-6 max-h-[70vh] overflow-y-auto">
              {selectedCall ? (
                <div className="space-y-3">
                  {transcripts.map(t => (
                    <div key={t.id} className={`flex ${t.role === "assistant" ? "justify-start" : "justify-end"}`}>
                      <div className={`max-w-[75%] p-3 rounded-xl text-sm ${t.role === "assistant" ? "bg-primary/10 text-foreground" : "bg-secondary text-foreground"}`}>
                        <p className="text-xs font-medium text-muted-foreground mb-1">{t.role === "assistant" ? "AI Agent" : "Candidate"}</p>
                        {t.content}
                      </div>
                    </div>
                  ))}
                  {transcripts.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">No transcript data for this call</p>}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full py-16 text-muted-foreground">
                  <MessageSquare className="w-10 h-10 mb-3 opacity-40" />
                  <p className="text-sm">Select a call to view its transcript</p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Transcripts;
