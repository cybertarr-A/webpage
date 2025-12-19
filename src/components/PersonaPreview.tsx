import { cn } from "@/lib/utils";

interface PersonaPreviewProps {
  answers: Record<string, string>;
  questions: string[];
  className?: string;
}

export function PersonaPreview({ answers, questions, className }: PersonaPreviewProps) {
  const hasAnswers = Object.values(answers).some((a) => a.trim() !== "");

  if (!hasAnswers) return null;

  return (
    <div
      className={cn(
        "animate-scale-in rounded-2xl p-6 bg-card border border-border shadow-lg",
        className
      )}
    >
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
          <span className="text-primary text-lg">✨</span>
        </div>
        <div>
          <h3 className="font-semibold text-foreground">Customer Persona Preview</h3>
          <p className="text-sm text-muted-foreground">Based on your answers</p>
        </div>
      </div>
      <div className="space-y-4">
        {questions.map((question, index) => {
          const answer = answers[`q${index}`];
          if (!answer?.trim()) return null;
          return (
            <div key={index} className="animate-slide-in" style={{ animationDelay: `${index * 50}ms` }}>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                {question.split("?")[0].substring(0, 30)}...
              </p>
              <p className="text-foreground font-medium">{answer}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
