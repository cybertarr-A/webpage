import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageLayout } from "@/components/PageLayout";
import { InstagramTable } from "@/components/InstagramTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Plus, Instagram, ArrowRight, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getStoredFormData, storeFormData } from "@/lib/n8n-utils";

interface InstagramEntry {
  username: string;
  addedAt: Date;
}

const MAX_USERNAMES = 10;

export default function InstagramCollection() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [entries, setEntries] = useState<InstagramEntry[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAdd = () => {
    const cleanUsername = username.trim().replace(/^@/, "");

    if (!cleanUsername) {
      toast.error("Please enter a username.");
      return;
    }

    if (entries.some((e) => e.username.toLowerCase() === cleanUsername.toLowerCase())) {
      toast.error("This username is already in your list.");
      return;
    }

    if (entries.length >= MAX_USERNAMES) {
      toast.error("You've reached the maximum of 10 usernames.");
      return;
    }

    setEntries((prev) => [...prev, { username: cleanUsername, addedAt: new Date() }]);
    setUsername("");
    toast.success(`Username added! ${MAX_USERNAMES - entries.length - 1} slots remaining.`);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleAdd();
    }
  };

  const handleContinue = async () => {
    const storedData = getStoredFormData();
    
    // If no Instagram entries, still send accumulated data
    if (entries.length === 0) {
      try {
        const sessionId = storedData.sessionId || crypto.randomUUID();
        
        // Send complete form data to n8n
        await supabase.functions.invoke("send-to-n8n", {
          body: {
            type: "complete_form_submission",
            session_id: sessionId,
            brand_persona: storedData.brandPersona || {},
            customer_persona: storedData.customerPersona || {},
            instagram_usernames: [],
            timestamp: new Date().toISOString(),
          },
        });
      } catch (error) {
        console.error("Error sending data to n8n:", error);
      }
      
      navigate("/generate");
      return;
    }

    setIsSubmitting(true);

    try {
      const sessionId = storedData.sessionId || crypto.randomUUID();
      
      // Save to instagram_data table with all fields
      const instagramDataEntries = entries.map((entry) => ({
        session_id: sessionId,
        username: entry.username,
        is_verified: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }));

      const { error: dataError } = await supabase
        .from("instagram_data")
        .insert(instagramDataEntries);

      if (dataError) throw dataError;

      // Also save to instagram_usernames for compatibility
      const instagramEntries = entries.map((entry) => ({
        session_id: sessionId,
        username: entry.username,
      }));

      const { error: usernamesError } = await supabase
        .from("instagram_usernames")
        .insert(instagramEntries);

      if (usernamesError) throw usernamesError;

      // Update session metadata
      const { error: metadataError } = await supabase
        .from("session_metadata")
        .upsert({
          session_id: sessionId,
          instagram_collection_completed: true,
          total_data: { usernames: entries.map((e) => e.username) },
          updated_at: new Date().toISOString(),
        }, { onConflict: 'session_id' });

      if (metadataError) throw metadataError;

      // Store Instagram data
      const instagramUsernames = entries.map((e) => e.username);
      storeFormData("instagramUsernames", instagramUsernames);

      // Send complete form data with all three sections to n8n
      await supabase.functions.invoke("send-to-n8n", {
        body: {
          type: "complete_form_submission",
          session_id: sessionId,
          brand_persona: storedData.brandPersona || {},
          customer_persona: storedData.customerPersona || {},
          instagram_usernames: instagramUsernames,
          timestamp: new Date().toISOString(),
        },
      });

      toast.success("All data saved and sent to n8n!");
      navigate("/generate");
    } catch (error) {
      console.error("Error saving Instagram usernames:", error);
      toast.error("Failed to save. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageLayout
      title="Instagram Collection"
      subtitle="Add up to 10 Instagram usernames to analyze (optional)"
    >
      <div className="space-y-8">
        {/* Progress indicator */}
        <div className="animate-fade-in flex items-center justify-center gap-2">
          {Array.from({ length: MAX_USERNAMES }).map((_, i) => (
            <div
              key={i}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                i < entries.length
                  ? "bg-primary scale-110"
                  : "bg-muted"
              }`}
            />
          ))}
        </div>

        {/* Input section */}
        {entries.length < MAX_USERNAMES && (
          <div className="animate-fade-in-up rounded-2xl p-6 bg-card border border-border shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Instagram className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-medium text-foreground">
                  Add Username ({entries.length}/{MAX_USERNAMES})
                </p>
                <p className="text-sm text-muted-foreground">
                  Enter an Instagram username without the @ symbol
                </p>
              </div>
            </div>
            
            <div className="flex gap-3">
              <div className="relative flex-1">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                  @
                </span>
                <Input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="username"
                  className="pl-8 rounded-xl h-12 border-border focus:border-primary transition-colors"
                />
              </div>
              <Button
                onClick={handleAdd}
                disabled={!username.trim()}
                size="lg"
                className="rounded-xl h-12 px-6 transition-all duration-300 hover:shadow-md hover:shadow-primary/20"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add
              </Button>
            </div>
          </div>
        )}

        {/* Table */}
        {entries.length > 0 && <InstagramTable entries={entries} />}

        {/* Empty state */}
        {entries.length === 0 && (
          <div className="animate-fade-in text-center py-12 text-muted-foreground">
            <Instagram className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p>Your usernames will appear here</p>
            <p className="text-sm mt-1">Adding usernames is optional</p>
          </div>
        )}

        {/* Continue button */}
        <div className="pt-8 flex justify-end">
          <Button
            onClick={handleContinue}
            disabled={isSubmitting}
            size="lg"
            className="rounded-full px-8 transition-all duration-300 hover:shadow-lg hover:shadow-primary/20"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                Continue to Generate Content
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </div>
    </PageLayout>
  );
}
