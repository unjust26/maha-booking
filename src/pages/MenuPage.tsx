import { useMutation, useQuery } from "convex/react";
import { Flame, UtensilsCrossed } from "lucide-react";
import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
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

  // Group items by category when showing all
  const grouped = filter === "all" && items
    ? categories.slice(1).map((cat) => ({
        ...cat,
        items: items.filter((i) => i.category === cat.value),
      })).filter((g) => g.items.length > 0)
    : null;

  return (
    <div className="min-h-[80vh]">
      <section className="py-12 md:py-16 text-center">
        <div className="container max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-medium">
            <UtensilsCrossed className="w-4 h-4" /> Food & Drinks
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Our Menu</h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            From fresh coffee to hearty burgers — fuel your game at Pool House Cafe.
          </p>
        </div>
      </section>

      <section className="pb-16">
        <div className="container max-w-4xl mx-auto">
          {/* Category filter */}
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setFilter(cat.value)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  filter === cat.value
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {cat.emoji} {cat.label}
              </button>
            ))}
          </div>

          {items === undefined ? (
            <p className="text-center text-muted-foreground">Loading menu...</p>
          ) : grouped ? (
            // Show grouped by category
            <div className="space-y-8">
              {grouped.map((group) => (
                <div key={group.value}>
                  <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <span className="text-2xl">{group.emoji}</span> {group.label}
                  </h2>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {group.items.map((item) => (
                      <MenuItem key={item._id} item={item} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            // Filtered view
            <div className="grid sm:grid-cols-2 gap-3">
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
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm">{item.name}</h3>
              {item.isPopular && (
                <span className="inline-flex items-center gap-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400">
                  <Flame className="w-2.5 h-2.5" /> Popular
                </span>
              )}
            </div>
            {item.description && (
              <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>
            )}
          </div>
          <span className="text-sm font-bold text-primary whitespace-nowrap">${item.price.toFixed(2)}</span>
        </div>
      </CardContent>
    </Card>
  );
}
