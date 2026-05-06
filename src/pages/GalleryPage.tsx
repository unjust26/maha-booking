import { useMutation, useQuery } from "convex/react";
import { Camera } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../../convex/_generated/api";

const categories = [
  { value: "all", label: "All" },
  { value: "venue", label: "Venue" },
  { value: "tournaments", label: "Tournaments" },
  { value: "events", label: "Events" },
  { value: "members", label: "Members" },
  { value: "food_drinks", label: "Food & Drinks" },
];

export default function GalleryPage() {
  const [filter, setFilter] = useState("all");
  const photos = useQuery(api.gallery.listActive, { category: filter === "all" ? undefined : filter });
  const seed = useMutation(api.gallery.seed);

  useEffect(() => { seed().catch(() => {}); }, [seed]);

  return (
    <div className="min-h-[80vh]">
      <section className="py-12 md:py-16 text-center">
        <div className="container max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-medium">
            <Camera className="w-4 h-4" /> Gallery
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Photo Gallery</h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Take a peek inside Pool House & Cafe — our tables, events, tournaments, and the good vibes.
          </p>
        </div>
      </section>

      <section className="pb-16">
        <div className="container max-w-5xl mx-auto">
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
                {cat.label}
              </button>
            ))}
          </div>

          {/* Photo grid */}
          {photos === undefined ? (
            <p className="text-center text-muted-foreground">Loading...</p>
          ) : photos.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Camera className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p>No photos in this category yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {photos.map((photo) => (
                <div
                  key={photo._id}
                  className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-border bg-muted"
                >
                  <img
                    src={photo.imageUrl}
                    alt={photo.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                      <p className="font-bold text-sm">{photo.title}</p>
                      {photo.description && (
                        <p className="text-xs text-white/80 mt-0.5">{photo.description}</p>
                      )}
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
