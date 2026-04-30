# Personal Operating System

A system to help log your daily life in one paragraph, automatically extracting people, tasks, diary entries, and learning memories using Google Gemini AI, backed by a Supabase Postgres database.

## Setup Instructions

### 1. Create a Supabase Project
1. Go to [Supabase](https://supabase.com/) and create a new project.
2. Go to SQL Editor in your Supabase dashboard.
3. Open `supabase/migrations/00000_schema.sql` and run the entire script. It will create all necessary tables and row-level security (RLS) policies.

### 2. Get API Keys
1. Get your **Supabase URL** and **Anon Key** from the Project settings > API.
2. Get your **Google Gemini API Key** from [Google AI Studio](https://aistudio.google.com/).

### 3. Setup Environment Variables
If you are running this locally outside of this AI Studio sandbox, create a `.env` file (copy from `.env.example`) and add your variables:
\`\`\`env
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
GEMINI_API_KEY=your-gemini-api-key
\`\`\`

*Note: Inside the Google AI Studio Sandbox, the `GEMINI_API_KEY` is injected from the Secrets manager. Set up the `VITE_` variables using the Settings / Secrets pane.*

### 4. Run Locally
\`\`\`bash
npm install
npm run dev
\`\`\`
This will start both a Vite server for the frontend and an Express API for the backend on \`http://localhost:3000\`.

### 5. Deploy to Vercel
Since this is a full-stack Node.js application (Express + Vite), you can deploy it to Vercel by modifying the builder configuration or simply deploy to a container platform like Render or Google Cloud Run. 

If you prefer Vercel and want serverless functions, move the expressive routes in \`server.ts\` under the \`api/\` directory structure natively supported by Vercel for Vite integrations.
