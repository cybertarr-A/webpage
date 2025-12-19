import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageLayout } from "@/components/PageLayout";
import { FormQuestion } from "@/components/FormQuestion";
import { ProgressBar } from "@/components/ProgressBar";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ArrowRight, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { storeFormData } from "@/lib/n8n-utils";

const questions = [
  "What is your company name?",
  "What does your company do in one sentence?",
  "What is your brand's core mission?",
  "How would you describe your brand tone? (e.g. friendly, professional, bold)",
  "What values matter most to your brand?",
  "What type of audience do you want to attract?",
  "What emotions should your brand evoke?",
  "Are there any brands you admire?",
  "What makes your brand different?",
  "Describe your brand personality in 3 words.",
];

export default function BrandPersona() {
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
      const sessionId = crypto.randomUUID();
      const entries = questions.map((question, index) => ({
        session_id: sessionId,
        question,
        answer: answers[`q${index}`] || "",
      }));

      const { error } = await supabase.from("brand_persona").insert(entries);

      if (error) throw error;

      // Store brand persona data for later n8n submission
      const brandData = Object.fromEntries(
        questions.map((q, i) => [q, answers[`q${i}`] || ""])
      );
      storeFormData("brandPersona", brandData);
      storeFormData("sessionId", sessionId);

      // Send to n8n
      await supabase.functions.invoke("send-to-n8n", {
        body: {
          type: "brand_persona",
          data: brandData,
          session_id: sessionId,
          timestamp: new Date().toISOString(),
        },
      });

      toast.success("Brand persona saved!");
      navigate("/customer");
    } catch (error) {
      console.error("Error saving brand persona:", error);
      toast.error("Failed to save. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageLayout
      title="Brand Persona"
      subtitle="Let's discover your brand's unique identity"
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
                Continue to Customer Persona
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </div>
    </PageLayout>
  );
}
