import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const body = await req.json();
    console.log("Vapi webhook event:", body.message?.type);

    const callId = body.message?.call?.metadata?.call_id;

    if (body.message?.type === "end-of-call-report") {
      const report = body.message;
      const durationSeconds = report.endedAt && report.startedAt
        ? Math.round((new Date(report.endedAt).getTime() - new Date(report.startedAt).getTime()) / 1000)
        : 0;

      // Extract score from summary (look for number pattern)
      let score = null;
      const summary = report.summary || report.analysis?.summary || "";
      const scoreMatch = summary.match(/(\d{1,3})(?:\/100|%|\s*out\s*of\s*100)/i);
      if (scoreMatch) score = parseInt(scoreMatch[1]);

      // Update call record
      await supabase.from("calls").update({
        status: "completed",
        duration_seconds: durationSeconds,
        score,
        summary,
        ended_at: report.endedAt || new Date().toISOString(),
      }).eq("id", callId);

      // Update candidate score
      if (score && callId) {
        const { data: callData } = await supabase.from("calls").select("candidate_id").eq("id", callId).single();
        if (callData?.candidate_id) {
          await supabase.from("candidates").update({ score, status: "screened" }).eq("id", callData.candidate_id);
        }
      }

      // Save transcript
      if (report.transcript && Array.isArray(report.transcript)) {
        const transcriptRows = report.transcript.map((t: any, i: number) => ({
          call_id: callId,
          role: t.role || "unknown",
          content: t.text || t.content || "",
          timestamp_ms: t.startTime || i * 1000,
        }));
        await supabase.from("transcripts").insert(transcriptRows);
      }
    } else if (body.message?.type === "status-update") {
      const status = body.message.status;
      if (callId && (status === "ringing" || status === "in-progress" || status === "forwarding")) {
        await supabase.from("calls").update({ status: "in-progress" }).eq("id", callId);
      }
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Webhook error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
