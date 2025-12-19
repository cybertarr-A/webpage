import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageLayout } from "@/components/PageLayout";
import { FormQuestion } from "@/components/FormQuestion";
import { ProgressBar } from "@/components/ProgressBar";
import { PersonaPreview } from "@/components/PersonaPreview";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ArrowRight, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { storeFormData, getStoredFormData } from "@/lib/n8n-utils";

const questions = [
  "What is the age range of your ideal customer?",
  "What is their primary goal?",
  "What problems do they face?",
  "What motivates their purchase decision?",
  "Where do they spend time online?",
  "What industry are they in?",
  "What is their budget range?",
  "What tone do they respond to best?",
  "What frustrates them the most?",
  "Describe your ideal customer in one sentence.",
];

export default function CustomerPersona() {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (index: number, value: string) => {
    setAnswers((prev) => ({ ...prev, [`q${index}`]: value }));
  };

  const completedCount = Object.values(answers).filter((a) => a.trim() !== "").length;
  const isComplete = completedCount === questions.length;

  const handleSubmit = async () => {
    if (!isComplete) {
      toast.error("Please answer all questions before continuing.");
      return;
    }

    setIsSubmitting(true);

    try {
      const storedData = getStoredFormData();
      const sessionId = storedData.sessionId || crypto.randomUUID();
      
      const entries = questions.map((question, index) => ({
        session_id: sessionId,
        question,
        answer: answers[`q${index}`] || "",
      }));

      const { error } = await supabase.from("customer_persona").insert(entries);

      if (error) throw error;

      // Store customer persona data for later n8n submission
      const customerData = Object.fromEntries(
        questions.map((q, i) => [q, answers[`q${i}`] || ""])
      );
      storeFormData("customerPersona", customerData);
      storeFormData("sessionId", sessionId);

      // Send to n8n
      await supabase.functions.invoke("send-to-n8n", {
        body: {
          type: "customer_persona",
          data: customerData,
          session_id: sessionId,
          timestamp: new Date().toISOString(),
        },
      });

      toast.success("Customer persona saved!");
      navigate("/instagram");
    } catch (error) {
      console.error("Error saving customer persona:", error);
      toast.error("Failed to save. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageLayout
      title="Ideal Target Customer"
      subtitle="Define who your perfect customer looks like"
    >
      <div className="space-y-6">
        <ProgressBar current={completedCount} total={questions.length} className="mb-8" />

        <div className="space-y-5">
          {questions.map((question, index) => (
            <FormQuestion
              key={index}
              question={question}
              value={answers[`q${index}`] || ""}
              onChange={(value) => handleChange(index, value)}
              index={index}
            />
          ))}
        </div>

        <div className="pt-8 flex justify-end">
          <Button
            onClick={handleSubmit}
            disabled={!isComplete || isSubmitting}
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
                Continue to Instagram
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </div>
    </PageLayout>
  );
}
