import { useState } from "react";
import { cn } from "@/lib/utils";

interface FormQuestionProps {
  question: string;
  value: string;
  onChange: (value: string) => void;
  index: number;
  placeholder?: string;
}

export function FormQuestion({
  question,
  value,
  onChange,
  index,
  placeholder = "Type your answer here...",
}: FormQuestionProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div
      className="animate-fade-in-up"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div
        className={cn(
          "group rounded-2xl p-6 transition-all duration-300 bg-card border",
          isFocused
            ? "border-primary shadow-lg shadow-primary/5"
            : "border-border shadow-sm hover:shadow-md hover:border-primary/30"
        )}
      >
        <label className="block mb-4">
          <span className="text-xs font-medium text-primary/70 uppercase tracking-wider">
            Question {index + 1}
          </span>
          <p className="text-foreground font-medium mt-1">{question}</p>
        </label>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          className={cn(
            "w-full px-4 py-3 rounded-xl border bg-background/50 transition-all duration-300",
            "placeholder:text-muted-foreground/50 text-foreground",
            "focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary",
            isFocused ? "border-primary" : "border-border"
          )}
        />
      </div>
    </div>
  );
}
