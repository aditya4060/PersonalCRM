import { useState } from "react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { Button, Input, Label, Card } from "../components/ui";

export default function Login() {
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin !== "3485") {
      alert("Invalid PIN.");
      return;
    }

    if (!isSupabaseConfigured) {
      alert("Supabase environment variables are missing! Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your deployment environment (e.g. Vercel).");
      return;
    }

    setLoading(true);
    
    // We seamlessly use a fixed account in Supabase so RLS policies continue to function
    const email = "admin@personalos.app";
    const password = "personal-os-pin-3485";
    
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      
      if (signInError) {
        if (signInError.message.includes("Invalid login credentials") || signInError.message.includes("not found")) {
           // Account doesn't exist yet, try to create it
           const { error: signUpError } = await supabase.auth.signUp({ 
             email, 
             password,
             options: {
               data: { full_name: "Admin" }
             }
           });
           
           if (signUpError) {
             alert("Error setting up internal account: " + signUpError.message);
             return;
           }
           
           // After sign up, if session is null, it means Email Confirmation is enabled
           const session = await supabase.auth.getSession();
           if (!session.data.session) {
             alert("Almost there! Your Supabase project requires Email Confirmation. Please go to your Supabase Dashboard -> Authentication -> Providers -> Email, and disable 'Confirm email'. Then try logging in again.");
           } else {
             window.location.href = "/dashboard";
           }
           return;
        } else if (signInError.message.includes("Email not confirmed")) {
           alert("Your Supabase project requires Email Confirmation. Please go to your Supabase Dashboard -> Authentication -> Providers -> Email, and disable 'Confirm email', then try logging in again.");
           return;
        } else {
           alert("Login failed: " + signInError.message);
           return;
        }
      }
      
      window.location.href = "/dashboard";
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full items-center justify-center bg-[#FBFBFB] font-sans">
      <Card className="w-full max-w-sm">
        <h1 className="text-2xl font-semibold mb-6 flex items-center gap-2">
          <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center text-white font-bold text-sm">O</div>
          Sign in
        </h1>
        <p className="text-sm text-slate-500 mb-6 leading-relaxed">Enter your preset PIN to access your Personal OS.</p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="space-y-1">
            <Label>PIN</Label>
            <Input 
              type="password" 
              value={pin} 
              onChange={e => setPin(e.target.value)} 
              placeholder="••••"
              required
              autoFocus
            />
          </div>
          <Button type="submit" className="w-full mt-4" disabled={loading}>
            {loading ? "Authenticating..." : "Access OS"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
