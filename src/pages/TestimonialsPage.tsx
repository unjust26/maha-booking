import { useMutation, useQuery } from "convex/react";
import { MessageSquareQuote, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
      <section className="py-12 md:py-16 text-center">
        <div className="container max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-medium">
            <MessageSquareQuote className="w-4 h-4" /> Testimonials
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">What Our Members Say</h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Don't just take our word for it — hear from the players and cafe lovers who make Pool House special.
          </p>
          <Button onClick={() => setShowForm(!showForm)} variant="outline">
            ✍️ Leave a Review
          </Button>
        </div>
      </section>

      <section className="pb-16">
        <div className="container max-w-4xl mx-auto space-y-6">
          {/* Submit form */}
          {showForm && (
            <Card className="border-primary/30">
              <CardContent className="pt-6 pb-6 space-y-4">
                <h3 className="font-bold">Share Your Experience</h3>
                <input
                  placeholder="Your name *"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                />
                <input
                  placeholder="Your role (e.g. Member, Regular Player)"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                />
                <textarea
                  placeholder="Tell us about your experience *"
                  value={form.text}
                  onChange={(e) => setForm({ ...form, text: e.target.value })}
                  rows={3}
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[80px]"
                />
                <div className="space-y-1">
                  <label className="text-sm font-medium">Rating</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} onClick={() => setForm({ ...form, rating: n })}>
                        <Star className={`w-6 h-6 ${n <= form.rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"}`} />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleSubmit} disabled={!form.name.trim() || !form.text.trim()}>Submit Review</Button>
                  <Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
                </div>
                <p className="text-xs text-muted-foreground">Your review will appear after admin approval.</p>
              </CardContent>
            </Card>
          )}

          {submitted && (
            <div className="bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 p-4 rounded-lg text-center text-sm">
              ✅ Thank you for your review! It will appear once approved by our team.
            </div>
          )}

          {/* Testimonials grid */}
          {testimonials === undefined ? (
            <p className="text-center text-muted-foreground">Loading...</p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {testimonials.map((t) => (
                <Card key={t._id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-5 space-y-3">
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} className={`w-4 h-4 ${n <= t.rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/20"}`} />
                      ))}
                    </div>
                    <p className="text-sm leading-relaxed">&ldquo;{t.text}&rdquo;</p>
                    <div className="flex items-center gap-3 pt-1">
                      <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">
                        {t.name[0]}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{t.name}</p>
                        {t.role && <p className="text-xs text-muted-foreground">{t.role}</p>}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
