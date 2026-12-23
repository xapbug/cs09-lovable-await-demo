import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Phone, PhoneOff, Loader2, Mic, MicOff, Volume2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import Vapi from "@vapi-ai/web";

type CallStatus = "idle" | "connecting" | "active" | "ended";

const CallButton = () => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [callStatus, setCallStatus] = useState<CallStatus>("idle");
  const [isMuted, setIsMuted] = useState(false);
  const [transcript, setTranscript] = useState<Array<{ role: string; content: string }>>([]);
  const [volumeLevel, setVolumeLevel] = useState(0);

  const vapiRef = useRef<Vapi | null>(null);
  const callIdRef = useRef<string | null>(null);
  const transcriptRef = useRef<Array<{ role: string; content: string; timestamp_ms: number }>>([]);
  const startTimeRef = useRef<number>(0);

  const getVapiSettings = async () => {
    const { data } = await supabase.from("app_settings").select("*");
    if (!data) return null;
    const map = Object.fromEntries((data as any[]).map(r => [r.key, r.value]));
    return {
      publicKey: map.vapi_public_key || "",
      assistantId: map.vapi_assistant_id || "",
    };
  };

  const saveCallResults = useCallback(async (callId: string, transcriptData: any[]) => {
    if (transcriptData.length > 0) {
      const rows = transcriptData.map(t => ({
        call_id: callId,
        role: t.role,
        content: t.content,
        timestamp_ms: t.timestamp_ms || 0,
      }));
      await supabase.from("transcripts").insert(rows);
    }
  }, []);

  const startCall = async () => {
    setDialogOpen(true);
    setCallStatus("connecting");
    setTranscript([]);
    transcriptRef.current = [];

    const settings = await getVapiSettings();
    if (!settings?.publicKey || !settings?.assistantId) {
      toast.error("Voice agent not configured. Please set up Vapi keys in Settings → Voice Agent.");
      setCallStatus("idle");
      return;
    }

    try {
      // Create call record
      const { data: callRecord, error: insertErr } = await supabase
        .from("calls")
        .insert({ status: "in-progress", started_at: new Date().toISOString() })
        .select()
        .single();

      if (insertErr || !callRecord) throw new Error("Failed to create call record");
      callIdRef.current = callRecord.id;

      // Initialize Vapi
      const vapi = new Vapi(settings.publicKey);
      vapiRef.current = vapi;

      vapi.on("call-start", () => {
        setCallStatus("active");
        toast.success("Connected! You're now speaking with the AI interviewer.");
      });

      vapi.on("call-end", async () => {
        setCallStatus("ended");
        const cid = callIdRef.current;
        if (cid) {
          const duration = Math.round((Date.now() - startTimeRef.current) / 1000);
          await supabase.from("calls").update({
            status: "completed",
            ended_at: new Date().toISOString(),
            duration_seconds: duration,
          }).eq("id", cid);
          await saveCallResults(cid, transcriptRef.current);
          toast.success("Interview completed! Results saved.");
        }
        cleanup();
      });

      vapi.on("speech-start", () => setVolumeLevel(0.5));
      vapi.on("speech-end", () => setVolumeLevel(0));
      vapi.on("volume-level", (level: number) => setVolumeLevel(level));

      vapi.on("message", (message: any) => {
        if (message.type === "transcript" && message.transcriptType === "final") {
          const entry = {
            role: message.role === "assistant" ? "assistant" : "user",
            content: message.transcript,
            timestamp_ms: Date.now() - startTimeRef.current,
          };
          transcriptRef.current.push(entry);
          setTranscript(prev => [...prev, { role: entry.role, content: entry.content }]);
        }

        if (message.type === "end-of-call-report") {
          const cid = callIdRef.current;
          if (cid) {
            supabase.from("calls").update({
              summary: message.summary || null,
              score: message.score || null,
              duration_seconds: message.durationSeconds || null,
            }).eq("id", cid);
          }
        }
      });

      vapi.on("error", (error: any) => {
        console.error("Vapi error:", error);
        toast.error(`Call error: ${error?.message || "Connection failed"}`);
        setCallStatus("idle");
        if (callIdRef.current) {
          supabase.from("calls").update({ status: "failed" }).eq("id", callIdRef.current);
        }
        cleanup();
      });

      startTimeRef.current = Date.now();
      await vapi.start(settings.assistantId);

    } catch (err: any) {
      console.error("Start call error:", err);
      toast.error(err.message || "Failed to start call");
      setCallStatus("idle");
      cleanup();
    }
  };

  const cleanup = () => {
    vapiRef.current = null;
    callIdRef.current = null;
    setIsMuted(false);
    setVolumeLevel(0);
    setTimeout(() => setCallStatus("idle"), 2000);
  };

  const endCall = () => {
    if (vapiRef.current) vapiRef.current.stop();
  };

  const toggleMute = () => {
    if (vapiRef.current) {
      const newMuted = !isMuted;
      vapiRef.current.setMuted(newMuted);
      setIsMuted(newMuted);
    }
  };

  const handleDialogClose = (open: boolean) => {
    if (callStatus === "active" || callStatus === "connecting") return;
    setDialogOpen(open);
    if (!open) {
      setCallStatus("idle");
      setTranscript([]);
    }
  };

  const fabStatusClass =
    callStatus === "connecting" ? "fab-connecting" :
    callStatus === "active" ? "fab-active" :
    callStatus === "ended" ? "fab-ended" : "fab-idle";

  return (
    <>
      <button
        onClick={() => {
          if (callStatus === "active") return;
          if (callStatus === "idle") startCall();
        }}
        className={`fixed bottom-6 right-6 z-50 w-16 h-16 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 cursor-pointer ${fabStatusClass}`}
      >
        {callStatus === "connecting" && <Loader2 className="w-6 h-6 text-primary-foreground animate-spin" />}
        {callStatus === "active" && (
          <PhoneOff className="w-6 h-6 text-primary-foreground" onClick={(e) => { e.stopPropagation(); endCall(); }} />
        )}
        {(callStatus === "ended" || callStatus === "idle") && <Phone className="w-6 h-6 text-primary-foreground" />}
      </button>

      <Dialog open={dialogOpen} onOpenChange={handleDialogClose}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display">
              {callStatus === "connecting" ? "Connecting..." :
               callStatus === "active" ? "Interview In Progress" :
               "Interview Ended"}
            </DialogTitle>
          </DialogHeader>

          {callStatus === "connecting" && (
            <div className="flex flex-col items-center py-8 space-y-4">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center animate-pulse">
                <Phone className="w-7 h-7 text-primary" />
              </div>
              <p className="text-sm text-muted-foreground">Connecting to AI interviewer...</p>
              <Loader2 className="w-5 h-5 animate-spin text-primary" />
            </div>
          )}

          {callStatus === "active" && (
            <div className="space-y-4">
              <div className="flex items-center justify-center">
                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center relative">
                  <div
                    className="absolute inset-0 rounded-full bg-primary/20 transition-transform duration-150"
                    style={{ transform: `scale(${1 + volumeLevel * 0.5})` }}
                  />
                  <Volume2 className="w-8 h-8 text-primary relative z-10" />
                </div>
              </div>
              <div className="max-h-48 overflow-y-auto space-y-2 p-3 rounded-lg bg-muted/30 border border-border">
                {transcript.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-2">Waiting for conversation...</p>
                )}
                {transcript.map((t, i) => (
                  <div key={i} className={`text-sm ${t.role === "assistant" ? "text-primary" : "text-foreground"}`}>
                    <span className="font-medium text-xs text-muted-foreground">
                      {t.role === "assistant" ? "AI Interviewer: " : "You: "}
                    </span>
                    {t.content}
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-center gap-3">
                <Button variant="outline" size="icon" onClick={toggleMute} className={isMuted ? "bg-destructive/10 border-destructive" : ""}>
                  {isMuted ? <MicOff className="w-4 h-4 text-destructive" /> : <Mic className="w-4 h-4" />}
                </Button>
                <Button variant="destructive" onClick={endCall} className="gap-2 px-6">
                  <PhoneOff className="w-4 h-4" /> End Interview
                </Button>
              </div>
            </div>
          )}

          {callStatus === "ended" && (
            <div className="flex flex-col items-center py-6 space-y-3">
              <div className="w-16 h-16 rounded-full bg-success/20 flex items-center justify-center">
                <Phone className="w-7 h-7 text-success" />
              </div>
              <p className="text-sm text-foreground font-medium">Interview completed!</p>
              <p className="text-xs text-muted-foreground">Your results and transcript have been saved.</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CallButton;
