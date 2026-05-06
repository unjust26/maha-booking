import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const subscribe = mutation({
  args: { email: v.string() },
  handler: async (ctx, { email }) => {
    // Check if already subscribed
    const existing = await ctx.db
      .query("newsletter")
      .withIndex("by_email", (q) => q.eq("email", email.toLowerCase()))
      .first();
    if (existing) {
      if (!existing.isActive) {
        await ctx.db.patch(existing._id, { isActive: true });
      }
      return { alreadySubscribed: true };
    }

    await ctx.db.insert("newsletter", {
      email: email.toLowerCase(),
      subscribedAt: new Date().toISOString(),
      isActive: true,
    });
    return { alreadySubscribed: false };
  },
});

export const unsubscribe = mutation({
  args: { email: v.string() },
  handler: async (ctx, { email }) => {
    const existing = await ctx.db
      .query("newsletter")
      .withIndex("by_email", (q) => q.eq("email", email.toLowerCase()))
      .first();
    if (existing) {
      await ctx.db.patch(existing._id, { isActive: false });
    }
  },
});

export const listAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("newsletter").order("desc").collect();
  },
});

export const stats = query({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("newsletter").collect();
    return {
      total: all.length,
      active: all.filter((s) => s.isActive).length,
    };
  },
});
