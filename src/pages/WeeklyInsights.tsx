import { useState } from "react";
import { Button, Card } from "../components/ui";

export default function WeeklyInsights() {
  const [insight, setInsight] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const fetchInsights = async () => {
    setLoading(true);
    try {
      const resp = await fetch("/api/ai/generate-weekly-insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          weekStart: "2026-04-24", 
          weekEnd: "2026-04-30",
          context: { diaryEntries: [], people: [], tasks: [], learning: [] } 
        })
      });
      let data;
      try {
        data = await resp.json();
      } catch (err) {
        throw new Error("Server returned an invalid response. Check Vercel logs or your API keys.");
      }
      
      if (!resp.ok) {
        throw new Error(data?.details || data?.error || "Unknown error from server");
      }
      setInsight(data);
    } catch (e: any) {
      console.error(e);
      alert("Failed to generate insights: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Weekly Insights</h1>
        <Button onClick={fetchInsights} disabled={loading}>
          {loading ? "Generating..." : "Generate This Week's Insights"}
        </Button>
      </div>
      {insight && (
        <Card className="p-6">
          <pre className="text-sm font-mono whitespace-pre-wrap">{JSON.stringify(insight, null, 2)}</pre>
        </Card>
      )}
    </div>
  );
}
