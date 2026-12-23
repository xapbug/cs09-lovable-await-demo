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
    const VAPI_API_KEY = Deno.env.get("VAPI_API_KEY");
    if (!VAPI_API_KEY) {
      return new Response(JSON.stringify({ error: "VAPI_API_KEY not configured" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const body = await req.json();
    const { action } = body;

    if (action === "start_call") {
      const { candidate_phone, candidate_name, candidate_role, call_id } = body;

      // Create Vapi outbound call
      const vapiRes = await fetch("https://api.vapi.ai/call/phone", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${VAPI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phoneNumberId: undefined, // User needs to configure their Vapi phone number
          customer: {
            number: candidate_phone,
            name: candidate_name,
          },
          assistant: {
            firstMessage: `Hi ${candidate_name}, this is an AI screening call for the ${candidate_role} position. I'll be asking you a few questions to learn more about your experience. Shall we begin?`,
            model: {
              provider: "openai",
              model: "gpt-4o",
              messages: [
                {
                  role: "system",
                  content: `You are a professional recruitment screening AI agent. You are conducting a phone screening interview for a ${candidate_role} position. 
                  
Your goals:
1. Introduce yourself and the purpose of the call
2. Ask about their relevant experience (2-3 questions)
3. Ask about their technical skills related to ${candidate_role}
4. Ask about their availability and salary expectations
5. Thank them and let them know next steps

Be professional, friendly, and concise. Score the candidate 0-100 based on their responses.
At the end, provide a brief summary and score.`,
                },
              ],
            },
            voice: {
              provider: "11labs",
              voiceId: "21m00Tcm4TlvDq8ikWAM", // Rachel voice
            },
            endCallFunctionEnabled: true,
            serverUrl: `${Deno.env.get("SUPABASE_URL")}/functions/v1/vapi-webhook`,
            metadata: { call_id },
          },
        }),
      });

      const vapiData = await vapiRes.json();

      if (!vapiRes.ok) {
        console.error("Vapi error:", vapiData);
        // Update call status to failed
        const supabase = createClient(
          Deno.env.get("SUPABASE_URL")!,
          Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
        );
        await supabase.from("calls").update({ status: "failed" }).eq("id", call_id);
        
        return new Response(JSON.stringify({ error: "Failed to start Vapi call", details: vapiData }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      return new Response(JSON.stringify({ success: true, call_id: vapiData.id }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Unknown action" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
