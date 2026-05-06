import { useMutation, useQuery } from "convex/react";
import { Clock, Gift, Sparkles, Tag, Users } from "lucide-react";
import { useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "../../convex/_generated/api";

const typeConfig = {
  happy_hour: { icon: Clock, color: "text-orange-600 dark:text-orange-400", bg: "bg-orange-100 dark:bg-orange-900/30", label: "Happy Hour" },
  member_deal: { icon: Users, color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-100 dark:bg-blue-900/30", label: "Member Deal" },
  seasonal: { icon: Sparkles, color: "text-purple-600 dark:text-purple-400", bg: "bg-purple-100 dark:bg-purple-900/30", label: "Seasonal" },
  special: { icon: Gift, color: "text-green-600 dark:text-green-400", bg: "bg-green-100 dark:bg-green-900/30", label: "Special Offer" },
};

export default function PromotionsPage() {
  const promos = useQuery(api.promotions.listActive);
  const seed = useMutation(api.promotions.seed);

  useEffect(() => { seed().catch(() => {}); }, [seed]);

  return (
    <div className="min-h-[80vh]">
      <section className="py-12 md:py-16 text-center">
        <div className="container max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-medium">
            <Tag className="w-4 h-4" /> Deals & Offers
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Promotions</h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Happy hours, member specials, and seasonal deals. There's always a good reason to play!
          </p>
        </div>
      </section>

      <section className="pb-16">
        <div className="container max-w-3xl mx-auto space-y-4">
          {promos === undefined ? (
            <p className="text-center text-muted-foreground">Loading...</p>
          ) : promos.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <Tag className="w-10 h-10 mx-auto mb-3 opacity-40" />
                <p className="text-lg font-medium">No active promotions</p>
                <p className="text-sm">Check back soon — new deals are always around the corner!</p>
              </CardContent>
            </Card>
          ) : (
            promos.map((promo) => {
              const cfg = typeConfig[promo.type];
              const Icon = cfg.icon;
              return (
                <Card key={promo._id} className="overflow-hidden hover:shadow-md transition-shadow">
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>
                          <Icon className="w-3 h-3" /> {cfg.label}
                        </span>
                        <h3 className="text-xl font-bold">{promo.title}</h3>
                      </div>
                      {promo.discount && (
                        <span className="inline-flex items-center gap-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap">
                          <Tag className="w-3 h-3" /> {promo.discount}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{promo.description}</p>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                      <span>📅 Valid {promo.validFrom} to {promo.validUntil}</span>
                    </div>
                    {promo.terms && (
                      <p className="text-xs text-muted-foreground/70 italic border-t border-border/50 pt-2 mt-2">
                        *{promo.terms}
                      </p>
                    )}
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
