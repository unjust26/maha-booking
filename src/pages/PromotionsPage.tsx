import { useMutation, useQuery } from "convex/react";
import { Clock, Gift, Sparkles, Tag, Users } from "lucide-react";
import { useEffect } from "react";
import { api } from "../../convex/_generated/api";

const typeConfig = {
  happy_hour: { icon: Clock, color: "text-orange-400", bg: "bg-orange-500/15 border border-orange-500/20", label: "Happy Hour" },
  member_deal: { icon: Users, color: "text-blue-400", bg: "bg-blue-500/15 border border-blue-500/20", label: "Member Deal" },
  seasonal: { icon: Sparkles, color: "text-purple-400", bg: "bg-purple-500/15 border border-purple-500/20", label: "Seasonal" },
  special: { icon: Gift, color: "text-green-400", bg: "bg-green-500/15 border border-green-500/20", label: "Special Offer" },
};

export default function PromotionsPage() {
  const promos = useQuery(api.promotions.listActive);
  const seed = useMutation(api.promotions.seed);
  useEffect(() => { seed().catch(() => {}); }, [seed]);

  return (
    <div className="min-h-[80vh]">
      {/* Hero */}
      <section className="relative py-16 md:py-24 text-center overflow-hidden hero-pattern">
        <div className="absolute top-1/3 right-1/3 w-60 h-60 bg-amber-500/10 rounded-full blur-[100px] animate-glow-pulse" />
        <div className="container max-w-3xl mx-auto space-y-5 relative z-10">
          <div className="animate-fade-up inline-flex items-center gap-2 bg-primary/15 border border-primary/30 text-primary px-5 py-2 rounded-full text-sm font-medium">
            <Tag className="w-4 h-4" /> Deals & Offers
          </div>
          <h1 className="animate-fade-up delay-200 text-4xl md:text-6xl font-black tracking-tight">
            <span className="text-gradient">Promotions</span>
          </h1>
          <p className="animate-fade-up delay-300 text-lg text-muted-foreground max-w-xl mx-auto">
            Happy hours, member specials, and seasonal deals. There's always a good reason to play!
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="container max-w-3xl mx-auto space-y-5">
          {promos === undefined ? (
            <p className="text-center text-muted-foreground">Loading...</p>
          ) : promos.length === 0 ? (
            <div className="glass-card rounded-2xl py-16 text-center">
              <Tag className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
              <p className="text-xl font-semibold">No active promotions</p>
              <p className="text-sm text-muted-foreground mt-2">Check back soon — new deals are always around the corner!</p>
            </div>
          ) : (
            promos.map((promo, i) => {
              const cfg = typeConfig[promo.type];
              const Icon = cfg.icon;
              return (
                <div
                  key={promo._id}
                  className="animate-fade-up glass-card rounded-2xl p-6 space-y-4 card-hover"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-2">
                      <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full ${cfg.bg} ${cfg.color}`}>
                        <Icon className="w-3 h-3" /> {cfg.label}
                      </span>
                      <h3 className="text-xl font-bold">{promo.title}</h3>
                    </div>
                    {promo.discount && (
                      <span className="inline-flex items-center gap-1 bg-green-500/15 border border-green-500/20 text-green-400 text-xs font-bold px-4 py-1.5 rounded-full whitespace-nowrap">
                        <Tag className="w-3 h-3" /> {promo.discount}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{promo.description}</p>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                    <span>📅 Valid {promo.validFrom} to {promo.validUntil}</span>
                  </div>
                  {promo.terms && (
                    <p className="text-xs text-muted-foreground/60 italic border-t border-border/20 pt-3 mt-2">
                      *{promo.terms}
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
