import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const listActive = query({
  args: {},
  handler: async (ctx) => {
    const now = new Date().toISOString().split("T")[0];
    const all = await ctx.db.query("promotions").collect();
    return all.filter((p) => p.isActive && p.validUntil >= now);
  },
});

export const listAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("promotions").order("desc").collect();
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    type: v.union(
      v.literal("happy_hour"),
      v.literal("member_deal"),
      v.literal("seasonal"),
      v.literal("special")
    ),
    discount: v.optional(v.string()),
    validFrom: v.string(),
    validUntil: v.string(),
    terms: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("promotions", { ...args, isActive: true });
  },
});

export const remove = mutation({
  args: { id: v.id("promotions") },
  handler: async (ctx, { id }) => {
    await ctx.db.delete(id);
  },
});

export const seed = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("promotions").first();
    if (existing) return;

    const promos = [
      {
        title: "Happy Hour 🕐",
        description: "Play for just $5/hour (everyone!) every weekday from 2 PM – 5 PM. Grab a friend and hit the tables!",
        type: "happy_hour" as const,
        discount: "$5/hr for all",
        validFrom: "2026-01-01",
        validUntil: "2026-12-31",
        terms: "Valid Mon–Fri, 2 PM – 5 PM only. Cannot combine with membership discounts.",
      },
      {
        title: "Bring-a-Friend Member Deal 🤝",
        description: "Members: bring a friend and they play at member rate ($6/hr) too! Perfect for introducing friends to the club.",
        type: "member_deal" as const,
        discount: "Friend plays at $6/hr",
        validFrom: "2026-01-01",
        validUntil: "2026-12-31",
        terms: "Active membership required. One friend per visit.",
      },
      {
        title: "Weekend Tournament Special 🏆",
        description: "Sign up for any weekend tournament and get a free drink from our cafe. Fuel up before you break!",
        type: "special" as const,
        discount: "Free drink with entry",
        validFrom: "2026-05-01",
        validUntil: "2026-06-30",
        terms: "One drink per tournament entry. Valid for hot or cold drinks only.",
      },
      {
        title: "Student Special 📚",
        description: "Show your student ID and play for $5/hour any day before 4 PM. Study break = pool break!",
        type: "seasonal" as const,
        discount: "$5/hr for students",
        validFrom: "2026-01-01",
        validUntil: "2026-12-31",
        terms: "Valid student ID required. Before 4 PM only.",
      },
    ];

    for (const p of promos) {
      await ctx.db.insert("promotions", { ...p, isActive: true });
    }
  },
});
