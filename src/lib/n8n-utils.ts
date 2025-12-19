import { supabase } from "@/integrations/supabase/client";

export interface FormData {
  brandPersona?: Record<string, string>;
  customerPersona?: Record<string, string>;
  instagramUsernames?: string[];
  sessionId: string;
  timestamp: string;
}

export const sendDataToN8n = async (data: FormData) => {
  try {
    const payload = {
      type: "complete_form_submission",
      session_id: data.sessionId,
      timestamp: data.timestamp,
      brand_persona: data.brandPersona || {},
      customer_persona: data.customerPersona || {},
      instagram_usernames: data.instagramUsernames || [],
    };

    // Send to n8n webhook
    const response = await supabase.functions.invoke("send-to-n8n", {
      body: payload,
    });

    if (response.error) {
      console.error("N8n webhook error:", response.error);
      throw response.error;
    }

    return response.data;
  } catch (error) {
    console.error("Error sending data to n8n:", error);
    throw error;
  }
};

// Store form data in session storage for accumulation
export const storeFormData = (key: string, data: Record<string, string> | string[]) => {
  try {
    const existing = JSON.parse(sessionStorage.getItem("formData") || "{}");
    const updated = { ...existing, [key]: data };
    sessionStorage.setItem("formData", JSON.stringify(updated));
    return updated;
  } catch (error) {
    console.error("Error storing form data:", error);
    return null;
  }
};

export const getStoredFormData = () => {
  try {
    return JSON.parse(sessionStorage.getItem("formData") || "{}");
  } catch (error) {
    console.error("Error retrieving form data:", error);
    return {};
  }
};

export const clearFormData = () => {
  sessionStorage.removeItem("formData");
};
