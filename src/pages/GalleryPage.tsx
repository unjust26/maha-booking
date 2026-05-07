import { useMutation, useQuery } from "convex/react";
import { Camera, X } from "lucide-react";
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
  const [lightbox, setLightbox] = useState<string | null>(null);
  const photos = useQuery(api.gallery.listActive, { category: filter === "all" ? undefined : filter });
  const seed = useMutation(api.gallery.seed);
  useEffect(() => { seed().catch(() => {}); }, [seed]);

  return (
    <div className="min-h-[80vh]">
      {/* Hero */}
      <section className="relative py-16 md:py-24 text-center overflow-hidden hero-pattern">
        <div className="absolute bottom-1/4 left-1/4 w-60 h-60 bg-primary/15 rounded-full blur-[100px] animate-glow-pulse" />
        <div className="container max-w-3xl mx-auto space-y-5 relative z-10">
          <div className="animate-fade-up inline-flex items-center gap-2 bg-primary/15 border border-primary/30 text-primary px-5 py-2 rounded-full text-sm font-medium">
            <Camera className="w-4 h-4" /> Gallery
          </div>
          <h1 className="animate-fade-up delay-200 text-4xl md:text-6xl font-black tracking-tight">
            Photo <span className="text-gradient">Gallery</span>
          </h1>
          <p className="animate-fade-up delay-300 text-lg text-muted-foreground max-w-xl mx-auto">
            A peek inside — our tables, events, tournaments, and the good vibes.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="container max-w-5xl mx-auto">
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
                {cat.label}
              </button>
            ))}
          </div>

          {/* Photo grid */}
          {photos === undefined ? (
            <p className="text-center text-muted-foreground">Loading...</p>
          ) : photos.length === 0 ? (
            <div className="text-center py-16">
              <Camera className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
              <p className="text-lg font-semibold">No photos in this category yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {photos.map((photo, i) => (
                <div
                  key={photo._id}
                  onClick={() => setLightbox(photo.imageUrl)}
                  className="animate-fade-up group relative aspect-[4/3] rounded-2xl overflow-hidden border border-border/30 cursor-pointer card-hover"
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <img
                    src={photo.imageUrl}
                    alt={photo.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="absolute bottom-0 left-0 right-0 p-5">
                      <p className="font-bold text-white text-sm">{photo.title}</p>
                      {photo.description && (
                        <p className="text-xs text-white/70 mt-1">{photo.description}</p>
                      )}
                    </div>
                  </div>
                  {/* Top-right glow accent */}
                  <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-8 h-8 rounded-full bg-primary/30 backdrop-blur-sm flex items-center justify-center">
                      <Camera className="w-4 h-4 text-white" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4 animate-fade-in" onClick={() => setLightbox(null)}>
          <button className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
            <X className="w-5 h-5 text-white" />
          </button>
          <img src={lightbox} alt="" className="max-w-full max-h-[85vh] rounded-xl object-contain" />
        </div>
      )}
    </div>
  );
}
