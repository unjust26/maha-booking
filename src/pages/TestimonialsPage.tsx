import { useMutation, useQuery } from "convex/react";
import { MessageSquareQuote, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { api } from "../../convex/_generated/api";

export default function TestimonialsPage() {
  const testimonials = useQuery(api.testimonials.listApproved);
  const submit = useMutation(api.testimonials.submit);
  const seed = useMutation(api.testimonials.seed);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", role: "", text: "", rating: 5 });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => { seed().catch(() => {}); }, [seed]);

  const handleSubmit = async () => {
    if (!form.name.trim() || !form.text.trim()) return;
    await submit({ name: form.name.trim(), role: form.role.trim() || undefined, text: form.text.trim(), rating: form.rating });
    setForm({ name: "", role: "", text: "", rating: 5 });
    setShowForm(false);
    setSubmitted(true);
  };

  return (
    <div className="min-h-[80vh]">
      {/* Hero */}
      <section className="relative py-16 md:py-24 text-center overflow-hidden hero-pattern">
        <div className="absolute bottom-1/4 left-1/3 w-60 h-60 bg-primary/15 rounded-full blur-[100px] animate-glow-pulse" />
        <div className="container max-w-3xl mx-auto space-y-5 relative z-10">
          <div className="animate-fade-up inline-flex items-center gap-2 bg-primary/15 border border-primary/30 text-primary px-5 py-2 rounded-full text-sm font-medium">
            <MessageSquareQuote className="w-4 h-4" /> Testimonials
          </div>
          <h1 className="animate-fade-up delay-200 text-4xl md:text-6xl font-black tracking-tight">
            What Our Members <span className="text-gradient">Say</span>
          </h1>
          <p className="animate-fade-up delay-300 text-lg text-muted-foreground max-w-xl mx-auto">
            Don't just take our word for it — hear from the players who make Pool House special.
          </p>
          <div className="animate-fade-up delay-400">
            <Button
              onClick={() => setShowForm(!showForm)}
              variant="outline"
              className="border-primary/30 hover:bg-primary/10 rounded-full px-6"
            >
              ✍️ Leave a Review
            </Button>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container max-w-4xl mx-auto space-y-8">
          {/* Submit form */}
          {showForm && (
            <div className="glass-card rounded-2xl p-6 space-y-4 animate-fade-up border-primary/20">
              <h3 className="font-bold text-lg">Share Your Experience</h3>
              <input
                placeholder="Your name *"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="flex h-11 w-full rounded-xl border border-border/50 bg-background/50 px-3 py-2 text-sm hover:border-primary/50 transition-colors focus:border-primary focus:ring-1 focus:ring-primary/50"
              />
              <input
                placeholder="Your role (e.g. Member, Regular Player)"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="flex h-11 w-full rounded-xl border border-border/50 bg-background/50 px-3 py-2 text-sm hover:border-primary/50 transition-colors focus:border-primary focus:ring-1 focus:ring-primary/50"
              />
              <textarea
                placeholder="Tell us about your experience *"
                value={form.text}
                onChange={(e) => setForm({ ...form, text: e.target.value })}
                rows={3}
                className="flex w-full rounded-xl border border-border/50 bg-background/50 px-3 py-3 text-sm min-h-[90px] hover:border-primary/50 transition-colors focus:border-primary focus:ring-1 focus:ring-primary/50"
              />
              <div className="space-y-2">
                <label className="text-sm font-medium">Rating</label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} onClick={() => setForm({ ...form, rating: n })} className="hover:scale-110 transition-transform">
                      <Star className={`w-7 h-7 ${n <= form.rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/20"}`} />
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3">
                <Button onClick={handleSubmit} disabled={!form.name.trim() || !form.text.trim()} className="bg-primary hover:bg-primary/90 rounded-xl">
                  Submit Review
                </Button>
                <Button variant="ghost" onClick={() => setShowForm(false)} className="text-muted-foreground">Cancel</Button>
              </div>
              <p className="text-xs text-muted-foreground">Your review will appear after admin approval.</p>
            </div>
          )}

          {submitted && (
            <div className="glass-card rounded-xl border-green-500/20 bg-green-500/10 p-4 text-center text-sm text-green-400 animate-fade-up">
              ✅ Thank you for your review! It will appear once approved by our team.
            </div>
          )}

          {/* Testimonials grid */}
          {testimonials === undefined ? (
            <p className="text-center text-muted-foreground">Loading...</p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-5">
              {testimonials.map((t, i) => (
                <div
                  key={t._id}
                  className="animate-fade-up glass-card rounded-2xl p-6 space-y-4 card-hover"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  {/* Stars */}
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} className={`w-4 h-4 ${n <= t.rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/15"}`} />
                    ))}
                  </div>

                  {/* Quote */}
                  <p className="text-sm leading-relaxed relative">
                    <span className="text-3xl text-primary/20 absolute -top-2 -left-1">"</span>
                    <span className="pl-4">{t.text}</span>
                  </p>

                  {/* Author */}
                  <div className="flex items-center gap-3 pt-2 border-t border-border/20">
                    <div className="w-9 h-9 rounded-full bg-primary/15 border border-primary/20 text-primary flex items-center justify-center text-sm font-bold">
                      {t.name[0]}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{t.name}</p>
                      {t.role && <p className="text-xs text-muted-foreground">{t.role}</p>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
