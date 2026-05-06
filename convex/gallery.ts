import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// List active gallery items (public)
export const listActive = query({
  args: { category: v.optional(v.string()) },
  handler: async (ctx, { category }) => {
    const all = await ctx.db.query("gallery").order("desc").collect();
    const active = all.filter((g) => g.isActive);
    if (category && category !== "all") {
      return active.filter((g) => g.category === category);
    }
    return active;
  },
});

// List all (admin)
export const listAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("gallery").order("desc").collect();
  },
});

// Add photo (admin)
export const add = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    imageUrl: v.string(),
    category: v.union(
      v.literal("venue"),
      v.literal("events"),
      v.literal("tournaments"),
      v.literal("members"),
      v.literal("food_drinks")
    ),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("gallery", { ...args, isActive: true });
  },
});

// Update photo (admin)
export const update = mutation({
  args: {
    id: v.id("gallery"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
    category: v.optional(
      v.union(
        v.literal("venue"),
        v.literal("events"),
        v.literal("tournaments"),
        v.literal("members"),
        v.literal("food_drinks")
      )
    ),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, { id, ...fields }) => {
    const updates: Record<string, any> = {};
    for (const [k, val] of Object.entries(fields)) {
      if (val !== undefined) updates[k] = val;
    }
    await ctx.db.patch(id, updates);
  },
});

// Delete (admin)
export const remove = mutation({
  args: { id: v.id("gallery") },
  handler: async (ctx, { id }) => {
    await ctx.db.delete(id);
  },
});

// Seed sample gallery
export const seed = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("gallery").first();
    if (existing) return;

    const samples = [
      { title: "Our Main Hall", description: "9 professional pool tables in our spacious venue", imageUrl: "https://images.unsplash.com/photo-1580397581145-21b7e6e5d0c1?w=800&q=80", category: "venue" as const },
      { title: "Table Setup", description: "Premium cloth and regulation balls", imageUrl: "https://images.unsplash.com/photo-1585053723199-dd5b96ef0ed8?w=800&q=80", category: "venue" as const },
      { title: "Friday Tournament", description: "Our weekly 8-ball tournament in action", imageUrl: "https://images.unsplash.com/photo-1615722520408-b2f20e0e5fa6?w=800&q=80", category: "tournaments" as const },
      { title: "Cafe Corner", description: "Enjoy coffee and snacks while watching the games", imageUrl: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&q=80", category: "food_drinks" as const },
      { title: "Member Night", description: "Monthly members get-together", imageUrl: "https://images.unsplash.com/photo-1543269664-76bc3997d9ea?w=800&q=80", category: "members" as const },
      { title: "Championship Finals", description: "Annual Pool House Championship 2025", imageUrl: "https://images.unsplash.com/photo-1609710228159-0fa9bd7c0827?w=800&q=80", category: "events" as const },
    ];

    for (const s of samples) {
      await ctx.db.insert("gallery", { ...s, isActive: true });
    }
  },
});
