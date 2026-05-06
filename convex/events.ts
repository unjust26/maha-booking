import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// List upcoming events (public)
export const listUpcoming = query({
  args: {},
  handler: async (ctx) => {
    const today = new Date().toISOString().split("T")[0];
    const all = await ctx.db
      .query("events")
      .withIndex("by_date")
      .order("asc")
      .collect();
    return all.filter((e) => e.isActive && e.date >= today);
  },
});

// List all events (admin)
export const listAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("events").order("desc").collect();
  },
});

// Create event (admin)
export const create = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    date: v.string(),
    time: v.string(),
    endTime: v.optional(v.string()),
    type: v.union(
      v.literal("tournament"),
      v.literal("event"),
      v.literal("promotion"),
      v.literal("special")
    ),
    imageUrl: v.optional(v.string()),
    entryFee: v.optional(v.number()),
    maxParticipants: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("events", { ...args, isActive: true });
  },
});

// Update event (admin)
export const update = mutation({
  args: {
    id: v.id("events"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    date: v.optional(v.string()),
    time: v.optional(v.string()),
    endTime: v.optional(v.string()),
    type: v.optional(
      v.union(
        v.literal("tournament"),
        v.literal("event"),
        v.literal("promotion"),
        v.literal("special")
      )
    ),
    imageUrl: v.optional(v.string()),
    entryFee: v.optional(v.number()),
    maxParticipants: v.optional(v.number()),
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

// Delete event (admin)
export const remove = mutation({
  args: { id: v.id("events") },
  handler: async (ctx, { id }) => {
    await ctx.db.delete(id);
  },
});

// Seed sample events
export const seed = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("events").first();
    if (existing) return;

    const today = new Date();
    const nextWeek = new Date(today.getTime() + 7 * 86400000);
    const nextMonth = new Date(today.getTime() + 30 * 86400000);

    await ctx.db.insert("events", {
      title: "Weekly 8-Ball Tournament",
      description:
        "Join our weekly 8-ball tournament! Open to all skill levels. Prizes for top 3 finishers. Sign up at the front desk or online.",
      date: nextWeek.toISOString().split("T")[0],
      time: "19:00",
      endTime: "22:00",
      type: "tournament",
      entryFee: 10,
      maxParticipants: 16,
      isActive: true,
    });

    await ctx.db.insert("events", {
      title: "Live Music & Pool Night",
      description:
        "Enjoy live acoustic music while playing pool! Drink specials all night. No cover charge.",
      date: new Date(today.getTime() + 14 * 86400000)
        .toISOString()
        .split("T")[0],
      time: "20:00",
      endTime: "23:00",
      type: "event",
      isActive: true,
    });

    await ctx.db.insert("events", {
      title: "Member Appreciation Day",
      description:
        "Free pool for all members! Plus complimentary snacks and drinks. Bring a friend and they get 50% off.",
      date: nextMonth.toISOString().split("T")[0],
      time: "12:00",
      endTime: "22:00",
      type: "special",
      isActive: true,
    });
  },
});
