import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get current user's membership
export const myMembership = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const membership = await ctx.db
      .query("memberships")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .first();

    if (!membership) return null;

    // Calculate days remaining
    const now = new Date();
    const expiry = new Date(membership.expiryDate);
    const diffMs = expiry.getTime() - now.getTime();
    const daysLeft = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
    const hoursLeft = Math.max(
      0,
      Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    );

    const isExpired = diffMs <= 0;

    return {
      ...membership,
      status: isExpired ? ("expired" as const) : membership.status,
      daysLeft,
      hoursLeft,
    };
  },
});

// Generate next member ID
async function getNextMemberId(ctx: any): Promise<string> {
  const allMemberships = await ctx.db.query("memberships").collect();
  const nextNum = allMemberships.length + 1;
  return `PH-${String(nextNum).padStart(4, "0")}`;
}

// Purchase membership
export const purchase = mutation({
  args: {
    plan: v.union(v.literal("with_shirt"), v.literal("without_shirt")),
    shirtName: v.optional(v.string()),
    shirtSize: v.optional(v.string()),
  },
  handler: async (ctx, { plan, shirtName, shirtSize }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    // Check if already has active membership
    const existing = await ctx.db
      .query("memberships")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .first();

    if (existing) {
      const expiry = new Date(existing.expiryDate);
      if (expiry > new Date() && existing.status === "active") {
        throw new Error("You already have an active membership");
      }
    }

    const memberId = await getNextMemberId(ctx);
    const price = plan === "with_shirt" ? 50 : 40;
    const startDate = new Date().toISOString().split("T")[0];
    const expiryDate = new Date(
      Date.now() + 365 * 24 * 60 * 60 * 1000
    )
      .toISOString()
      .split("T")[0];

    return await ctx.db.insert("memberships", {
      userId,
      memberId,
      plan,
      price,
      startDate,
      expiryDate,
      status: "active",
      ...(plan === "with_shirt" && shirtName ? { shirtName } : {}),
      ...(plan === "with_shirt" && shirtSize ? { shirtSize } : {}),
    });
  },
});

// Renew membership
export const renew = mutation({
  args: {
    membershipId: v.id("memberships"),
    plan: v.union(v.literal("with_shirt"), v.literal("without_shirt")),
    shirtName: v.optional(v.string()),
    shirtSize: v.optional(v.string()),
  },
  handler: async (ctx, { membershipId, plan, shirtName, shirtSize }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    const membership = await ctx.db.get(membershipId);
    if (!membership) throw new Error("Membership not found");

    const price = plan === "with_shirt" ? 50 : 40;

    // Extend from expiry date if still active, or from today if expired
    const now = new Date();
    const currentExpiry = new Date(membership.expiryDate);
    const baseDate = currentExpiry > now ? currentExpiry : now;

    const newExpiry = new Date(
      baseDate.getTime() + 365 * 24 * 60 * 60 * 1000
    )
      .toISOString()
      .split("T")[0];

    await ctx.db.patch(membershipId, {
      plan,
      price,
      expiryDate: newExpiry,
      status: "active",
      ...(plan === "with_shirt" && shirtName ? { shirtName } : {}),
      ...(plan === "with_shirt" && shirtSize ? { shirtSize } : {}),
    });
  },
});

// Admin: list all memberships
export const listAll = query({
  args: {},
  handler: async (ctx) => {
    const memberships = await ctx.db
      .query("memberships")
      .order("desc")
      .collect();

    // Enrich with user info
    const enriched = await Promise.all(
      memberships.map(async (m) => {
        const user = await ctx.db.get(m.userId);
        const now = new Date();
        const expiry = new Date(m.expiryDate);
        const diffMs = expiry.getTime() - now.getTime();
        const daysLeft = Math.max(
          0,
          Math.ceil(diffMs / (1000 * 60 * 60 * 24))
        );

        return {
          ...m,
          userName: (user as any)?.name || (user as any)?.email || "Unknown",
          userEmail: (user as any)?.email || "",
          daysLeft,
          status: diffMs <= 0 ? ("expired" as const) : m.status,
        };
      })
    );

    return enriched;
  },
});

// Admin: membership stats
export const stats = query({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("memberships").collect();
    const now = new Date();

    const active = all.filter(
      (m) => m.status === "active" && new Date(m.expiryDate) > now
    );
    const expired = all.filter(
      (m) => m.status !== "active" || new Date(m.expiryDate) <= now
    );

    return {
      total: all.length,
      active: active.length,
      expired: expired.length,
      totalRevenue: all.reduce((sum, m) => sum + m.price, 0),
    };
  },
});
