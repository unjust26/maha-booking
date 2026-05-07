import { useMutation, useQuery } from "convex/react";
import { CalendarDays, Clock, DollarSign, Trophy, Users, Sparkles, PartyPopper } from "lucide-react";
import { useEffect } from "react";
import { api } from "../../convex/_generated/api";

const typeConfig = {
  tournament: { icon: Trophy, color: "text-yellow-400", bg: "bg-yellow-500/15 border border-yellow-500/20", label: "Tournament" },
  event: { icon: PartyPopper, color: "text-blue-400", bg: "bg-blue-500/15 border border-blue-500/20", label: "Event" },
  promotion: { icon: Sparkles, color: "text-green-400", bg: "bg-green-500/15 border border-green-500/20", label: "Promotion" },
  special: { icon: PartyPopper, color: "text-purple-400", bg: "bg-purple-500/15 border border-purple-500/20", label: "Special" },
};

export default function EventsPage() {
  const events = useQuery(api.events.listUpcoming);
  const seed = useMutation(api.events.seed);
  useEffect(() => { seed().catch(() => {}); }, [seed]);

  return (
    <div className="min-h-[80vh]">
      {/* Hero */}
      <section className="relative py-16 md:py-24 text-center overflow-hidden hero-pattern">
        <div className="absolute top-1/3 right-1/4 w-60 h-60 bg-primary/15 rounded-full blur-[100px] animate-glow-pulse" />
        <div className="container max-w-3xl mx-auto space-y-5 relative z-10">
          <div className="animate-fade-up inline-flex items-center gap-2 bg-primary/15 border border-primary/30 text-primary px-5 py-2 rounded-full text-sm font-medium">
            <CalendarDays className="w-4 h-4" /> Upcoming Events
          </div>
          <h1 className="animate-fade-up delay-200 text-4xl md:text-6xl font-black tracking-tight">
            Events & <span className="text-gradient">Tournaments</span>
          </h1>
          <p className="animate-fade-up delay-300 text-lg text-muted-foreground max-w-xl mx-auto">
            Tournaments, live music, member nights, and more. There's always something happening!
          </p>
        </div>
      </section>

      {/* Events List */}
      <section className="py-16">
        <div className="container max-w-3xl mx-auto space-y-5">
          {events === undefined ? (
            <p className="text-center text-muted-foreground">Loading events...</p>
          ) : events.length === 0 ? (
            <div className="glass-card rounded-2xl py-16 text-center">
              <CalendarDays className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
              <p className="text-xl font-semibold">No upcoming events</p>
              <p className="text-sm text-muted-foreground mt-2">Check back soon — we're always planning something fun!</p>
            </div>
          ) : (
            events.map((event, i) => {
              const cfg = typeConfig[event.type];
              const Icon = cfg.icon;
              return (
                <div
                  key={event._id}
                  className="animate-fade-up glass-card rounded-2xl overflow-hidden card-hover"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <div className="flex flex-col sm:flex-row">
                    {/* Date badge */}
                    <div className="sm:w-32 flex-shrink-0 bg-primary/5 border-b sm:border-b-0 sm:border-r border-border/20 flex flex-col items-center justify-center p-5">
                      <span className="text-sm text-primary/70 uppercase font-medium">
                        {new Date(event.date + "T00:00").toLocaleDateString("en", { month: "short" })}
                      </span>
                      <span className="text-4xl font-black text-gradient-gold">
                        {new Date(event.date + "T00:00").getDate()}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(event.date + "T00:00").toLocaleDateString("en", { weekday: "long" })}
                      </span>
                    </div>
                    {/* Content */}
                    <div className="flex-1 p-6 space-y-3">
                      <div>
                        <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full ${cfg.bg} ${cfg.color}`}>
                          <Icon className="w-3 h-3" /> {cfg.label}
                        </span>
                        <h3 className="text-xl font-bold mt-2">{event.title}</h3>
                      </div>
                      <p className="text-muted-foreground text-sm leading-relaxed">{event.description}</p>
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-primary" />
                          {event.time}{event.endTime ? ` – ${event.endTime}` : ""}
                        </span>
                        {event.entryFee !== undefined && (
                          <span className="flex items-center gap-1.5">
                            <DollarSign className="w-4 h-4 text-primary" /> ${event.entryFee} entry
                          </span>
                        )}
                        {event.maxParticipants !== undefined && (
                          <span className="flex items-center gap-1.5">
                            <Users className="w-4 h-4 text-primary" /> Max {event.maxParticipants}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
