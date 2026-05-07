import { useMutation, useQuery } from "convex/react";
import { Flame, UtensilsCrossed } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../../convex/_generated/api";

const categories = [
  { value: "all", label: "All", emoji: "🍽" },
  { value: "hot_drinks", label: "Hot Drinks", emoji: "☕" },
  { value: "cold_drinks", label: "Cold Drinks", emoji: "🧊" },
  { value: "snacks", label: "Snacks", emoji: "🍟" },
  { value: "mains", label: "Mains", emoji: "🍔" },
  { value: "desserts", label: "Desserts", emoji: "🍰" },
];

export default function MenuPage() {
  const [filter, setFilter] = useState("all");
  const items = useQuery(api.menu.listByCategory, { category: filter === "all" ? undefined : filter });
  const seed = useMutation(api.menu.seed);
  useEffect(() => { seed().catch(() => {}); }, [seed]);

  const grouped = filter === "all" && items
    ? categories.slice(1).map((cat) => ({
        ...cat,
        items: items.filter((i) => i.category === cat.value),
      })).filter((g) => g.items.length > 0)
    : null;

  return (
    <div className="min-h-[80vh]">
      {/* Hero */}
      <section className="relative py-16 md:py-24 text-center overflow-hidden hero-pattern">
        <div className="absolute top-1/4 left-1/3 w-60 h-60 bg-amber-500/10 rounded-full blur-[100px] animate-glow-pulse" />
        <div className="container max-w-3xl mx-auto space-y-5 relative z-10">
          <div className="animate-fade-up inline-flex items-center gap-2 bg-primary/15 border border-primary/30 text-primary px-5 py-2 rounded-full text-sm font-medium">
            <UtensilsCrossed className="w-4 h-4" /> Food & Drinks
          </div>
          <h1 className="animate-fade-up delay-200 text-4xl md:text-6xl font-black tracking-tight">
            Our <span className="text-gradient">Menu</span>
          </h1>
          <p className="animate-fade-up delay-300 text-lg text-muted-foreground max-w-xl mx-auto">
            From fresh coffee to hearty burgers — fuel your game at Pool House Cafe.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="container max-w-4xl mx-auto">
          {/* Category filter */}
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setFilter(cat.value)}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                  filter === cat.value
                    ? "bg-primary text-primary-foreground glow-green"
                    : "glass text-muted-foreground hover:text-foreground hover:bg-white/10"
                }`}
              >
                {cat.emoji} {cat.label}
              </button>
            ))}
          </div>

          {items === undefined ? (
            <p className="text-center text-muted-foreground">Loading menu...</p>
          ) : grouped ? (
            <div className="space-y-10">
              {grouped.map((group, gi) => (
                <div key={group.value} className="animate-fade-up" style={{ animationDelay: `${gi * 100}ms` }}>
                  <div className="section-divider text-lg font-bold mb-6">
                    <span className="text-2xl mr-2">{group.emoji}</span> {group.label}
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {group.items.map((item) => (
                      <MenuItem key={item._id} item={item} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {items.map((item) => (
                <MenuItem key={item._id} item={item} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function MenuItem({ item }: { item: any }) {
  return (
    <div className="glass-card rounded-xl p-5 card-hover group">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-sm group-hover:text-primary transition-colors">{item.name}</h3>
            {item.isPopular && (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-medium px-2 py-0.5 rounded-full bg-orange-500/15 border border-orange-500/20 text-orange-400">
                <Flame className="w-2.5 h-2.5" /> Popular
              </span>
            )}
          </div>
          {item.description && (
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{item.description}</p>
          )}
        </div>
        <span className="text-sm font-bold text-gradient-gold whitespace-nowrap">${item.price.toFixed(2)}</span>
      </div>
    </div>
  );
}
