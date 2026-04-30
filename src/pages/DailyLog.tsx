import { useState } from "react";
import { Button, Card, Label } from "../components/ui";

export default function DailyLog() {
  const [paragraph, setParagraph] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<any>(null);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const resp = await fetch("/api/ai/preview-daily-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dailyParagraph: paragraph, date, context: { homeCity: "San Francisco" } }),
      });
      
      let data;
      try {
        data = await resp.json();
      } catch (err) {
        throw new Error("Server returned an invalid response (possibly a 500 HTML page). Check Vercel logs or your API keys.");
      }

      if (!resp.ok) {
        throw new Error(data?.details || data?.error || "Unknown error from server");
      }
      setPreview(data);
    } catch (e: any) {
      console.error(e);
      alert("Failed to generate preview: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto h-full flex flex-col pt-4">
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-semibold text-slate-900">Daily Log</h1>
        <div className="flex items-center gap-4">
          <input 
            type="date" 
            value={date} 
            onChange={e => setDate(e.target.value)}
            className="border border-slate-200 rounded-md px-3 py-1.5 text-sm outline-none focus:border-black"
          />
        </div>
      </div>

      <div className="flex-1 flex gap-8">
        <div className="flex-1 max-w-xl flex flex-col">
          <Label className="mb-4">Daily Paragraph</Label>
          <textarea
            value={paragraph}
            onChange={e => setParagraph(e.target.value)}
            className="w-full flex-1 min-h-[480px] p-6 bg-transparent border border-slate-200 rounded-xl focus:ring-1 focus:ring-black focus:border-black outline-none text-lg leading-relaxed placeholder:text-slate-300 resize-none"
            placeholder="What happened today? Name names, locations, and tasks..."
          />
          <div className="flex items-center justify-between mt-4">
            <p className="text-xs text-slate-400">{paragraph.split(/\s+/).filter(w => w.length > 0).length} words</p>
            <Button onClick={handleGenerate} disabled={loading || !paragraph.trim()}>
              {loading ? "Analyzing..." : "Generate Preview"}
            </Button>
          </div>
        </div>

        {preview && (
          <div className="w-[500px] flex-shrink-0 bg-[#F8F9FA] rounded-2xl border border-slate-200 p-8 flex flex-col">
            <h2 className="text-2xl font-serif text-slate-900 mb-2 italic">Generation Preview</h2>
            <div className="flex-1 bg-white border border-slate-200 rounded-xl p-6 shadow-sm overflow-auto max-h-[500px]">
              <pre className="text-xs font-mono whitespace-pre-wrap">{JSON.stringify(preview, null, 2)}</pre>
            </div>
            <div className="flex gap-4 justify-end mt-6">
              <Button variant="ghost" onClick={() => setPreview(null)}>Discard</Button>
              <Button onClick={() => alert("Save function not implemented yet")}>Approve & Save</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
