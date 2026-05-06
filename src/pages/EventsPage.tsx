import { useMutation, useQuery } from "convex/react";
import { CalendarDays, Clock, DollarSign, Trophy, Users, Sparkles, PartyPopper } from "lucide-react";
import { useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "../../convex/_generated/api";

const typeConfig = {
  tournament: { icon: Trophy, color: "text-yellow-600 dark:text-yellow-400", bg: "bg-yellow-100 dark:bg-yellow-900/30", label: "Tournament" },
  event: { icon: PartyPopper, color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-100 dark:bg-blue-900/30", label: "Event" },
  promotion: { icon: Sparkles, color: "text-green-600 dark:text-green-400", bg: "bg-green-100 dark:bg-green-900/30", label: "Promotion" },
  special: { icon: PartyPopper, color: "text-purple-600 dark:text-purple-400", bg: "bg-purple-100 dark:bg-purple-900/30", label: "Special" },
};

export default function EventsPage() {
  const events = useQuery(api.events.listUpcoming);
  const seed = useMutation(api.events.seed);

  useEffect(() => { seed().catch(() => {}); }, [seed]);

  return (
    <div className="min-h-[80vh]">
      <section className="py-12 md:py-16 text-center">
        <div className="container max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-medium">
            <CalendarDays className="w-4 h-4" /> Upcoming Events
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Events & Tournaments</h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Tournaments, live music, member nights, and more. There's always something happening at Pool House & Cafe!
          </p>
        </div>
      </section>

      <section className="pb-16">
        <div className="container max-w-3xl mx-auto space-y-4">
          {events === undefined ? (
            <p className="text-center text-muted-foreground">Loading events...</p>
          ) : events.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <CalendarDays className="w-10 h-10 mx-auto mb-3 opacity-40" />
                <p className="text-lg font-medium">No upcoming events</p>
                <p className="text-sm">Check back soon — we're always planning something fun!</p>
              </CardContent>
            </Card>
          ) : (
            events.map((event) => {
              const cfg = typeConfig[event.type];
              const Icon = cfg.icon;
              return (
                <Card key={event._id} className="overflow-hidden">
                  <CardContent className="p-0">
                    <div className="flex flex-col sm:flex-row">
                      {/* Date badge */}
                      <div className="sm:w-28 flex-shrink-0 bg-primary/5 flex flex-col items-center justify-center p-4 border-b sm:border-b-0 sm:border-r border-border">
                        <span className="text-sm text-muted-foreground uppercase">
                          {new Date(event.date + "T00:00").toLocaleDateString("en", { month: "short" })}
                        </span>
                        <span className="text-3xl font-bold">
                          {new Date(event.date + "T00:00").getDate()}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(event.date + "T00:00").toLocaleDateString("en", { weekday: "short" })}
                        </span>
                      </div>
                      {/* Content */}
                      <div className="flex-1 p-5 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>
                              <Icon className="w-3 h-3" /> {cfg.label}
                            </span>
                            <h3 className="text-xl font-bold mt-1">{event.title}</h3>
                          </div>
                        </div>
                        <p className="text-muted-foreground text-sm">{event.description}</p>
                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {event.time}{event.endTime ? ` – ${event.endTime}` : ""}
                          </span>
                          {event.entryFee !== undefined && (
                            <span className="flex items-center gap-1">
                              <DollarSign className="w-4 h-4" /> ${event.entryFee} entry
                            </span>
                          )}
                          {event.maxParticipants !== undefined && (
                            <span className="flex items-center gap-1">
                              <Users className="w-4 h-4" /> Max {event.maxParticipants} players
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
