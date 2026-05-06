import { useMutation } from "convex/react";
import { Mail, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { api } from "../../convex/_generated/api";

export function NewsletterSignup() {
  const subscribe = useMutation(api.newsletterSubs.subscribe);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setStatus("error");
      setMessage("Please enter a valid email");
      return;
    }
    setStatus("loading");
    try {
      const result = await subscribe({ email: email.trim() });
      setStatus("success");
      setMessage(result.alreadySubscribed ? "You're already subscribed! 🎱" : "Welcome aboard! 🎉");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Something went wrong. Please try again.");
    }
  };

  return (
    <section className="bg-primary/5 border-t border-border">
      <div className="container max-w-2xl mx-auto py-12 px-4 text-center space-y-4">
        <Mail className="w-8 h-8 text-primary mx-auto" />
        <h3 className="text-xl font-bold">Stay in the Loop</h3>
        <p className="text-sm text-muted-foreground">
          Get notified about tournaments, events, and exclusive member deals. No spam, just good stuff.
        </p>

        {status === "success" ? (
          <div className="flex items-center justify-center gap-2 text-green-600 dark:text-green-400 font-medium">
            <CheckCircle2 className="w-5 h-5" /> {message}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex gap-2 max-w-md mx-auto">
            <input
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setStatus("idle"); }}
              placeholder="your@email.com"
              className="flex h-10 flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <Button type="submit" disabled={status === "loading"}>
              {status === "loading" ? "..." : "Subscribe"}
            </Button>
          </form>
        )}
        {status === "error" && <p className="text-xs text-destructive">{message}</p>}
      </div>
    </section>
  );
}
