import express from "express";
import { GoogleGenAI, Type } from "@google/genai";
import path from "path";
import * as dotenv from "dotenv";

dotenv.config();

let aiClient: GoogleGenAI | null = null;
function getAI() {
  if (!aiClient) {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY environment variable is not set. Please configure it in your deployment platform.");
    }
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: Preview Daily Log
  app.post("/api/ai/preview-daily-log", async (req, res) => {
    try {
      const ai = getAI();
      const { dailyParagraph, date, context } = req.body;
      const { homeCity, existingPeople = [], lastDiaryEntries = [], learningMemory = [] } = context || {};

      const promptContext = `
      Context Data for duplicate detection and continuity:
      - Home City: ${homeCity || "Unknown"}
      - Existing People (Do not add them again if they exist here): ${JSON.stringify(existingPeople, null, 2)}
      - Last 15 Days Entries: ${JSON.stringify(lastDiaryEntries, null, 2)}
      - Learning Memory: ${JSON.stringify(learningMemory, null, 2)}
      
      User's Daily Log Paragraph for ${date}:
      "${dailyParagraph}"
      `;

      const response = await ai.models.generateContent({
        model: process.env.GEMINI_MODEL || "gemini-1.5-flash",
        contents: [
          { role: "user", parts: [{ text: promptContext }] }
        ],
        config: {
          systemInstruction: `You are my personal operating system assistant.
          Convert my daily paragraph into structured data.
          Use context only for continuity and duplicate detection. Do not invent details.
          
          Defaults:
          - If no other city is explicitly mentioned, use home city.
          - If no people are clearly mentioned, return empty people arrays.
          - If no future tasks are clearly mentioned, return empty reminders array.
          - If reminder has date but no time, use 09:00.
          - If reminder has no date, add validation issue instead of creating task.
          - Only add real identifiable people. Do not add generic people like 'professor' unless a real name is given.
          - Capitalize names properly.
          - If unsure whether a person already exists, put them in peopleConflicts.
          - If person already exists, put them in peopleToUpdate, not peopleToAdd.
          - Do not over-personalize learning updates.
          - Return valid JSON only adhering strictly to the schema provided.`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              diaryTitle: { type: Type.STRING },
              diaryEntry: { type: Type.STRING },
              city: { type: Type.STRING },
              places: { type: Type.STRING },
              completedTasks: { type: Type.STRING },
              peopleMentioned: { type: Type.STRING },
              remindersMentioned: { type: Type.STRING },
              summary: { type: Type.STRING },
              peopleToAdd: { 
                type: Type.ARRAY, 
                items: { type: Type.OBJECT, properties: {
                  name: { type: Type.STRING },
                  role: { type: Type.STRING },
                  company: { type: Type.STRING },
                  city: { type: Type.STRING },
                  whereMet: { type: Type.STRING },
                  firstMetDate: { type: Type.STRING },
                  lastInteractionDate: { type: Type.STRING },
                  interactionCount: { type: Type.INTEGER },
                  context: { type: Type.STRING },
                  followUpNeeded: { type: Type.STRING },
                  notes: { type: Type.STRING },
                  tags: { type: Type.ARRAY, items: { type: Type.STRING } }
                }}
              },
              peopleToUpdate: { 
                type: Type.ARRAY, 
                items: { type: Type.OBJECT, properties: {
                  personId: { type: Type.STRING },
                  name: { type: Type.STRING },
                  lastInteractionDate: { type: Type.STRING },
                  contextToAppend: { type: Type.STRING },
                  followUpNeeded: { type: Type.STRING },
                  notesToAppend: { type: Type.STRING },
                  tagsToAppend: { type: Type.ARRAY, items: { type: Type.STRING } }
                }}
              },
              peopleConflicts: {
                type: Type.ARRAY,
                items: { type: Type.OBJECT, properties: {
                  newPerson: { type: Type.STRING },
                  existingPerson: { type: Type.STRING },
                  issue: { type: Type.STRING },
                  suggestedAction: { type: Type.STRING }
                }}
              },
              tasksToAdd: {
                type: Type.ARRAY,
                items: { type: Type.OBJECT, properties: {
                  title: { type: Type.STRING },
                  dueDate: { type: Type.STRING },
                  time: { type: Type.STRING },
                  priority: { type: Type.STRING },
                  notes: { type: Type.STRING },
                  relatedPersonName: { type: Type.STRING }
                }}
              },
              learningUpdates: {
                type: Type.ARRAY,
                items: { type: Type.OBJECT, properties: {
                  key: { type: Type.STRING },
                  newValue: { type: Type.STRING },
                  reason: { type: Type.STRING }
                }}
              },
              validationIssues: {
                type: Type.ARRAY,
                items: { type: Type.OBJECT, properties: {
                  field: { type: Type.STRING },
                  issue: { type: Type.STRING },
                  suggestedFix: { type: Type.STRING }
                }}
              },
              summaryForApproval: { type: Type.STRING }
            }
          }
        }
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: "Failed to generate preview", details: error.message || String(error) });
    }
  });

  // API Route: Generate Weekly Insights
  app.post("/api/ai/generate-weekly-insights", async (req, res) => {
    try {
      const ai = getAI();
      const { weekStart, weekEnd, context } = req.body;
      
      const promptContext = `
      Generating weekly insights based on the following:
      - Week Start: ${weekStart}
      - Week End: ${weekEnd}
      - Diary Entries: ${JSON.stringify(context?.diaryEntries, null, 2)}
      - People Interacted With: ${JSON.stringify(context?.people, null, 2)}
      - Tasks Completed/Pending: ${JSON.stringify(context?.tasks, null, 2)}
      - Learning Memory: ${JSON.stringify(context?.learning, null, 2)}
      `;

      const response = await ai.models.generateContent({
        model: process.env.GEMINI_MODEL || "gemini-1.5-flash",
        contents: [ { role: "user", parts: [{ text: promptContext }] }],
        config: {
          systemInstruction: "You are my personal operating system reflecting on the week. Provide concise and structured insights.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              weekStart: { type: Type.STRING },
              weekEnd: { type: Type.STRING },
              summary: { type: Type.STRING },
              peopleMet: { type: Type.STRING },
              followUps: { type: Type.STRING },
              patterns: { type: Type.STRING },
              suggestions: { type: Type.STRING }
            }
          }
        }
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: "Failed to generate weekly insights", details: error.message || String(error) });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production" && !process.env.VERCEL) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  if (process.env.NODE_ENV !== "production" || !process.env.VERCEL) {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  }

  return app;
}

const appPromise = startServer();

export default async function handler(req: any, res: any) {
  const app = await appPromise;
  return app(req, res);
}
