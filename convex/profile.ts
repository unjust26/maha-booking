import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get current user's full profile
export const myProfile = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const user = await ctx.db.get(userId);
    if (!user) return null;

    // Membership
    const membership = await ctx.db
      .query("memberships")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .first();

    let membershipInfo = null;
    if (membership) {
      const now = new Date();
      const expiry = new Date(membership.expiryDate);
      const diffMs = expiry.getTime() - now.getTime();
      const daysLeft = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
      const hoursLeft = Math.max(0, Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)));
      membershipInfo = {
        ...membership,
        status: diffMs <= 0 ? ("expired" as const) : membership.status,
        daysLeft,
        hoursLeft,
      };
    }

    // Bookings stats
    const allBookings = await ctx.db
      .query("bookings")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const totalBookings = allBookings.length;
    const completedBookings = allBookings.filter((b) => b.status === "completed").length;
    const totalHoursPlayed = allBookings
      .filter((b) => b.status === "completed")
      .reduce((sum, b) => sum + b.durationHours, 0);
    const totalSpent = allBookings
      .filter((b) => b.status === "completed" || b.status === "confirmed")
      .reduce((sum, b) => sum + b.totalPrice, 0);
    const favouriteTable = (() => {
      const counts: Record<number, number> = {};
      for (const b of allBookings.filter((x) => x.status === "completed")) {
        counts[b.tableNumber] = (counts[b.tableNumber] || 0) + 1;
      }
      const sorted = Object.entries(counts).sort(([, a], [, b]) => b - a);
      return sorted.length > 0 ? Number(sorted[0][0]) : null;
    })();

    // Tournament achievements
    const achievements = await ctx.db
      .query("memberAchievements")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    // Tournament participations
    const participations = await ctx.db
      .query("tournamentParticipants")
      .collect();
    const myParticipations = participations.filter(
      (p) => p.userId === userId
    );
    const tournamentWins = myParticipations.reduce((s, p) => s + p.wins, 0);
    const tournamentLosses = myParticipations.reduce((s, p) => s + p.losses, 0);

    return {
      user: {
        id: userId,
        name: (user as any)?.name || (user as any)?.email?.split("@")[0] || "Member",
        email: (user as any)?.email || "",
        image: (user as any)?.image || null,
      },
      membership: membershipInfo,
      stats: {
        totalBookings,
        completedBookings,
        totalHoursPlayed,
        totalSpent,
        favouriteTable,
        tournamentsPlayed: myParticipations.length,
        tournamentWins,
        tournamentLosses,
      },
      achievements: achievements.sort(
        (a, b) => new Date(b.tournamentDate).getTime() - new Date(a.tournamentDate).getTime()
      ),
    };
  },
});

// Get public profile by membership ID (for leaderboard/public view)
export const getPublicProfile = query({
  args: { memberId: v.string() },
  handler: async (ctx, { memberId }) => {
    const membership = await ctx.db
      .query("memberships")
      .withIndex("by_member_id", (q) => q.eq("memberId", memberId))
      .first();

    if (!membership) return null;

    const user = await ctx.db.get(membership.userId);
    const achievements = await ctx.db
      .query("memberAchievements")
      .withIndex("by_user", (q) => q.eq("userId", membership.userId))
      .collect();

    return {
      memberId: membership.memberId,
      name: (user as any)?.name || "Member",
      plan: membership.plan,
      memberSince: membership.startDate,
      achievements: achievements.sort(
        (a, b) => new Date(b.tournamentDate).getTime() - new Date(a.tournamentDate).getTime()
      ),
    };
  },
});

// Admin: add achievement to a member
export const addAchievement = mutation({
  args: {
    userId: v.id("users"),
    tournamentId: v.optional(v.id("tournaments")),
    tournamentTitle: v.string(),
    tournamentDate: v.string(),
    placement: v.number(),
    prizeWon: v.optional(v.string()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("memberAchievements", {
      ...args,
      awardedAt: new Date().toISOString(),
    });
  },
});

// Admin: remove achievement
export const removeAchievement = mutation({
  args: { id: v.id("memberAchievements") },
  handler: async (ctx, { id }) => {
    await ctx.db.delete(id);
  },
});

// Admin: list all members with their achievements (for admin panel)
export const listMembersWithAchievements = query({
  args: {},
  handler: async (ctx) => {
    const memberships = await ctx.db.query("memberships").order("desc").collect();

    const result = await Promise.all(
      memberships.map(async (m) => {
        const user = await ctx.db.get(m.userId);
        const achievements = await ctx.db
          .query("memberAchievements")
          .withIndex("by_user", (q) => q.eq("userId", m.userId))
          .collect();

        const now = new Date();
        const expiry = new Date(m.expiryDate);
        const isActive = expiry > now && m.status === "active";

        return {
          userId: m.userId,
          memberId: m.memberId,
          name: (user as any)?.name || (user as any)?.email?.split("@")[0] || "Unknown",
          email: (user as any)?.email || "",
          plan: m.plan,
          status: isActive ? "active" : "expired",
          memberSince: m.startDate,
          achievementCount: achievements.length,
          achievements,
        };
      })
    );

    return result;
  },
});
