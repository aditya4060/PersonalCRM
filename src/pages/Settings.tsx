import { useState } from "react";
import { Card, Input, Label, Button } from "../components/ui";
import { supabase } from "../lib/supabase";
import JSZip from "jszip";

export default function Settings() {
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      const zip = new JSZip();

      // Fetch all user data
      const [
        { data: diaries },
        { data: people },
        { data: tasks },
        { data: learning },
        { data: insights }
      ] = await Promise.all([
        supabase.from("diary_entries").select("*"),
        supabase.from("people").select("*"),
        supabase.from("tasks").select("*"),
        supabase.from("learning_memory").select("*"),
        supabase.from("weekly_insights").select("*")
      ]);

      // Add files to ZIP
      if (diaries) zip.file("diaries.json", JSON.stringify(diaries, null, 2));
      if (people) zip.file("people.json", JSON.stringify(people, null, 2));
      if (tasks) zip.file("tasks.json", JSON.stringify(tasks, null, 2));
      if (learning) zip.file("learning_memory.json", JSON.stringify(learning, null, 2));
      if (insights) zip.file("weekly_insights.json", JSON.stringify(insights, null, 2));

      // Generate the zip folder as a blob
      const content = await zip.generateAsync({ type: "blob" });

      // Trigger download using the native browser API
      const url = window.URL.createObjectURL(content);
      const a = document.createElement("a");
      a.href = url;
      a.download = `personal_os_export_${new Date().toISOString().split("T")[0]}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error(error);
      alert("Failed to export data.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="max-w-xl space-y-6 flex flex-col pt-4 mx-auto w-full">
      <h1 className="text-2xl font-semibold text-slate-900 border-b border-slate-200 pb-4">Settings</h1>
      
      <Card>
        <h2 className="text-lg font-medium border-b border-slate-100 pb-2 mb-4">Profile</h2>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Home City</Label>
            <Input defaultValue="San Francisco" />
            <p className="text-xs text-slate-500">Used as default context for daily logs.</p>
          </div>
          <div className="space-y-2">
            <Label>Timezone</Label>
            <Input defaultValue="America/Los_Angeles" />
          </div>
          <Button>Save Profile</Button>
        </div>
      </Card>

      <Card>
        <h2 className="text-lg font-medium border-b border-slate-100 pb-2 mb-4">Data Management</h2>
        <div className="space-y-4">
          <p className="text-sm text-slate-600">Download a complete backup of everything you have in your Personal OS.</p>
          <Button variant="outline" onClick={handleExport} disabled={exporting}>
            {exporting ? "Compiling Export..." : "Export All Data (ZIP)"}
          </Button>
        </div>
      </Card>
    </div>
  );
}
