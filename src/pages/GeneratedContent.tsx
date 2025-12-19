import { useState } from "react";
import { PageLayout } from "@/components/PageLayout";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2, Copy, Check } from "lucide-react";
import { toast } from "sonner";

export default function GeneratedContent() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    setIsGenerating(true);
    
    // Simulate content generation
    await new Promise((resolve) => setTimeout(resolve, 2000));
    
    const sampleContent = `Based on your brand persona and target customer insights, here are some content ideas:

📝 **Brand Story Post**
Share your journey and what drives your mission. Your audience connects with authentic stories that align with their values.

💡 **Value-Driven Content**
Create posts that highlight how your solutions address your customers' pain points and frustrations.

🎯 **Engagement Post**
Ask your audience about their biggest challenges. This builds community and provides valuable insights.

📸 **Behind-the-Scenes**
Show the human side of your brand. Your target audience responds well to transparency and authenticity.

✨ **Inspirational Quote**
Share quotes that resonate with your brand personality and the emotions you want to evoke.`;

    setGeneratedContent(sampleContent);
    setIsGenerating(false);
    toast.success("Content generated successfully!");
  };

  const handleCopy = async () => {
    if (generatedContent) {
      await navigator.clipboard.writeText(generatedContent);
      setCopied(true);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <PageLayout
      title="Generated Content"
      subtitle="Generate content ideas based on your inputs"
    >
      <div className="space-y-8">
        {/* Generator button */}
        <div className="animate-fade-in-up flex justify-center">
          <Button
            onClick={handleGenerate}
            disabled={isGenerating}
            size="lg"
            className="rounded-full px-10 py-6 text-lg transition-all duration-300 hover:shadow-xl hover:shadow-primary/30 hover:scale-105"
          >
            {isGenerating ? (
              <>
                <Loader2 className="mr-3 h-5 w-5 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="mr-3 h-5 w-5" />
                Generate Content
              </>
            )}
          </Button>
        </div>

        {/* Generated content display */}
        {generatedContent && (
          <div className="animate-scale-in rounded-2xl p-6 bg-card border border-border shadow-lg">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Your Content Ideas</h3>
                  <p className="text-sm text-muted-foreground">Based on your brand profile</p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopy}
                className="rounded-full"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 mr-1" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 mr-1" />
                    Copy
                  </>
                )}
              </Button>
            </div>
            <div className="prose prose-sm max-w-none text-foreground whitespace-pre-wrap leading-relaxed">
              {generatedContent}
            </div>
          </div>
        )}

        {/* Empty state */}
        {!generatedContent && !isGenerating && (
          <div className="animate-fade-in text-center py-16 text-muted-foreground">
            <Sparkles className="w-16 h-16 mx-auto mb-4 opacity-20" />
            <p className="text-lg">Click the button above to generate content</p>
            <p className="text-sm mt-2">Based on your brand persona and customer insights</p>
          </div>
        )}
      </div>
    </PageLayout>
  );
}
