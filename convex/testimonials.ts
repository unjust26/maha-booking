import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const listApproved = query({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("testimonials").order("desc").collect();
    return all.filter((t) => t.isApproved);
  },
});

export const listAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("testimonials").order("desc").collect();
  },
});

export const submit = mutation({
  args: {
    name: v.string(),
    role: v.optional(v.string()),
    text: v.string(),
    rating: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("testimonials", {
      ...args,
      isApproved: false, // needs admin approval
    });
  },
});

export const approve = mutation({
  args: { id: v.id("testimonials") },
  handler: async (ctx, { id }) => {
    await ctx.db.patch(id, { isApproved: true });
  },
});

export const remove = mutation({
  args: { id: v.id("testimonials") },
  handler: async (ctx, { id }) => {
    await ctx.db.delete(id);
  },
});

export const seed = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("testimonials").first();
    if (existing) return;

    const reviews = [
      {
        name: "Ahmad R.",
        role: "Regular Member",
        text: "Best pool house in town! The tables are always in perfect condition and the coffee is amazing. I come here every weekend with my friends.",
        rating: 5,
      },
      {
        name: "Sarah L.",
        role: "Tournament Player",
        text: "The weekly tournaments are so well organized. Great atmosphere, fair play, and the staff is super friendly. Highly recommend joining!",
        rating: 5,
      },
      {
        name: "Mike D.",
        role: "Member since 2025",
        text: "Membership is totally worth it. The $6/hr rate saves me money every week, and the exclusive member nights are a blast. Plus you get a cool shirt!",
        rating: 4,
      },
      {
        name: "Farah N.",
        role: "Cafe Lover",
        text: "I sometimes come just for the food and coffee! The club sandwich is incredible. Watching pool games while sipping a latte is the perfect evening.",
        rating: 5,
      },
      {
        name: "Jason T.",
        role: "Casual Player",
        text: "Clean venue, great tables, friendly people. The online booking makes it so easy — just pick a table and show up. No waiting!",
        rating: 4,
      },
      {
        name: "Aisha K.",
        role: "Student",
        text: "Love the student special! $5/hr before 4 PM is unbeatable. Perfect way to relax after classes. The nachos are addictive too!",
        rating: 5,
      },
    ];

    for (const r of reviews) {
      await ctx.db.insert("testimonials", { ...r, isApproved: true });
    }
  },
});
