import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface N8nPayload {
  type: "brand_persona" | "customer_persona" | "instagram_usernames";
  data: Record<string, unknown>;
  session_id: string;
  timestamp: string;
}

const MAX_RETRIES = 3;
const INITIAL_DELAY_MS = 1000;

async function sendWithRetry(webhookUrl: string, payload: N8nPayload): Promise<Response> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      console.log(`Attempt ${attempt + 1}/${MAX_RETRIES} - Sending to n8n`);
      
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        console.log(`Success on attempt ${attempt + 1}`);
        return response;
      }

      const errorText = await response.text();
      lastError = new Error(`n8n returned ${response.status}: ${errorText}`);
      console.error(`Attempt ${attempt + 1} failed:`, lastError.message);
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      console.error(`Attempt ${attempt + 1} error:`, lastError.message);
    }

    if (attempt < MAX_RETRIES - 1) {
      const delay = INITIAL_DELAY_MS * Math.pow(2, attempt);
      console.log(`Waiting ${delay}ms before retry...`);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw lastError || new Error("All retry attempts failed");
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const webhookUrl = Deno.env.get("N8N_WEBHOOK_URL");
    
    if (!webhookUrl) {
      console.error("N8N_WEBHOOK_URL not configured");
      throw new Error("N8N webhook URL not configured");
    }

    const payload: N8nPayload = await req.json();
    console.log("Payload received:", JSON.stringify(payload));

    const response = await sendWithRetry(webhookUrl, payload);
    const responseData = await response.text();
    console.log("n8n response:", responseData);

    return new Response(
      JSON.stringify({ success: true, message: "Data sent to n8n successfully" }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error in send-to-n8n function:", errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
