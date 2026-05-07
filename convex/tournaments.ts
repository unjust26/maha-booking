import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// List active tournaments (upcoming + in progress)
export const listActive = query({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("tournaments").collect();
    return all.filter((t) => t.isActive && t.status !== "completed");
  },
});

// List past/completed tournaments
export const listPast = query({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("tournaments").order("desc").collect();
    return all.filter((t) => t.status === "completed");
  },
});

// Get tournament detail with participants and matches
export const getDetail = query({
  args: { id: v.id("tournaments") },
  handler: async (ctx, { id }) => {
    const tournament = await ctx.db.get(id);
    if (!tournament) return null;

    const participants = await ctx.db
      .query("tournamentParticipants")
      .withIndex("by_tournament", (q) => q.eq("tournamentId", id))
      .collect();

    const matches = await ctx.db
      .query("tournamentMatches")
      .withIndex("by_tournament", (q) => q.eq("tournamentId", id))
      .collect();

    // Build leaderboard sorted by wins desc, losses asc
    const leaderboard = [...participants].sort(
      (a, b) => b.wins - a.wins || a.losses - b.losses
    );

    return { ...tournament, participants, matches, leaderboard };
  },
});

// List all (admin)
export const listAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("tournaments").order("desc").collect();
  },
});

// Create tournament (admin)
export const create = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    date: v.string(),
    format: v.union(
      v.literal("single_elimination"),
      v.literal("double_elimination"),
      v.literal("round_robin")
    ),
    entryFee: v.optional(v.number()),
    prizePool: v.optional(v.string()),
    maxPlayers: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("tournaments", {
      ...args,
      status: "registration",
      isActive: true,
    });
  },
});

// Register a player
export const registerPlayer = mutation({
  args: {
    tournamentId: v.id("tournaments"),
    playerName: v.string(),
  },
  handler: async (ctx, { tournamentId, playerName }) => {
    const tournament = await ctx.db.get(tournamentId);
    if (!tournament) throw new Error("Tournament not found");

    const participants = await ctx.db
      .query("tournamentParticipants")
      .withIndex("by_tournament", (q) => q.eq("tournamentId", tournamentId))
      .collect();

    if (participants.length >= tournament.maxPlayers) {
      throw new Error("Tournament is full");
    }

    const { getAuthUserId } = await import("@convex-dev/auth/server");
    const userId = await getAuthUserId(ctx);

    return await ctx.db.insert("tournamentParticipants", {
      tournamentId,
      userId: userId ?? undefined,
      playerName,
      seed: participants.length + 1,
      wins: 0,
      losses: 0,
      isEliminated: false,
    });
  },
});

// Update match result (admin)
export const updateMatch = mutation({
  args: {
    matchId: v.id("tournamentMatches"),
    player1Score: v.number(),
    player2Score: v.number(),
  },
  handler: async (ctx, { matchId, player1Score, player2Score }) => {
    const match = await ctx.db.get(matchId);
    if (!match) throw new Error("Match not found");

    const winnerId = player1Score > player2Score ? match.player1Id : match.player2Id;
    const loserId = player1Score > player2Score ? match.player2Id : match.player1Id;

    await ctx.db.patch(matchId, {
      player1Score,
      player2Score,
      winnerId,
      status: "completed",
    });

    // Update participant stats
    if (winnerId) {
      const winner = await ctx.db.get(winnerId);
      if (winner) await ctx.db.patch(winnerId, { wins: winner.wins + 1 });
    }
    if (loserId) {
      const loser = await ctx.db.get(loserId);
      if (loser) await ctx.db.patch(loserId, { losses: loser.losses + 1, isEliminated: true });
    }
  },
});

// Update tournament status (admin)
export const updateStatus = mutation({
  args: {
    id: v.id("tournaments"),
    status: v.union(
      v.literal("registration"),
      v.literal("in_progress"),
      v.literal("completed")
    ),
  },
  handler: async (ctx, { id, status }) => {
    await ctx.db.patch(id, { status });
  },
});

export const remove = mutation({
  args: { id: v.id("tournaments") },
  handler: async (ctx, { id }) => {
    // Delete participants and matches
    const participants = await ctx.db
      .query("tournamentParticipants")
      .withIndex("by_tournament", (q) => q.eq("tournamentId", id))
      .collect();
    for (const p of participants) await ctx.db.delete(p._id);

    const matches = await ctx.db
      .query("tournamentMatches")
      .withIndex("by_tournament", (q) => q.eq("tournamentId", id))
      .collect();
    for (const m of matches) await ctx.db.delete(m._id);

    await ctx.db.delete(id);
  },
});

// Seed sample tournament
export const seed = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("tournaments").first();
    if (existing) return;

    const tid = await ctx.db.insert("tournaments", {
      title: "Weekly 8-Ball Championship",
      description: "Every Friday night! Single elimination bracket. Winner takes the pot.",
      date: "2026-05-09",
      format: "single_elimination",
      entryFee: 10,
      prizePool: "$100 + trophy",
      maxPlayers: 16,
      status: "registration",
      isActive: true,
    });

    // Seed some players
    const players = ["Alex C.", "Jordan R.", "Sam K.", "Riley M.", "Casey T.", "Morgan L."];
    const pIds = [];
    for (let i = 0; i < players.length; i++) {
      const pid = await ctx.db.insert("tournamentParticipants", {
        tournamentId: tid,
        playerName: players[i],
        seed: i + 1,
        wins: 0,
        losses: 0,
        isEliminated: false,
      });
      pIds.push(pid);
    }

    // Seed round 1 matches
    for (let i = 0; i < pIds.length; i += 2) {
      if (i + 1 < pIds.length) {
        await ctx.db.insert("tournamentMatches", {
          tournamentId: tid,
          round: 1,
          matchNumber: Math.floor(i / 2) + 1,
          player1Id: pIds[i],
          player2Id: pIds[i + 1],
          status: "pending",
        });
      }
    }

    // Completed tournament for leaderboard
    await ctx.db.insert("tournaments", {
      title: "April Pool Masters",
      description: "Monthly championship - completed",
      date: "2026-04-25",
      format: "single_elimination",
      entryFee: 15,
      prizePool: "$200",
      maxPlayers: 8,
      status: "completed",
      isActive: true,
    });
  },
});
