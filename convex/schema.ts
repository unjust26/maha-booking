import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const schema = defineSchema({
  ...authTables,

  // Pool tables (9 tables)
  poolTables: defineTable({
    number: v.number(),
    name: v.string(),
    isActive: v.boolean(),
  }).index("by_active", ["isActive"]),

  // Bookings for pool tables
  bookings: defineTable({
    userId: v.id("users"),
    customerName: v.optional(v.string()),
    customerEmail: v.optional(v.string()),
    tableId: v.id("poolTables"),
    tableNumber: v.number(),
    date: v.string(),
    startTime: v.string(),
    endTime: v.string(),
    durationHours: v.number(),
    pricePerHour: v.number(),
    totalPrice: v.number(),
    isMemberRate: v.boolean(),
    isOpenTable: v.optional(v.boolean()),
    status: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("completed"),
      v.literal("cancelled")
    ),
    adminNotes: v.optional(v.string()),
  })
    .index("by_status", ["status"])
    .index("by_date", ["date"])
    .index("by_table_date", ["tableId", "date"])
    .index("by_user", ["userId"]),

  // Memberships
  memberships: defineTable({
    userId: v.id("users"),
    memberId: v.string(),
    plan: v.union(v.literal("with_shirt"), v.literal("without_shirt")),
    price: v.number(),
    startDate: v.string(),
    expiryDate: v.string(),
    status: v.union(
      v.literal("active"),
      v.literal("expired"),
      v.literal("cancelled")
    ),
    // Shirt customization (when plan = with_shirt)
    shirtName: v.optional(v.string()),
    shirtSize: v.optional(v.string()),
  })
    .index("by_user", ["userId"])
    .index("by_member_id", ["memberId"])
    .index("by_status", ["status"]),

  // Events & tournaments
  events: defineTable({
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
    isActive: v.boolean(),
  }).index("by_date", ["date"]),

  // Gallery photos
  gallery: defineTable({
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
    isActive: v.boolean(),
  }).index("by_category", ["category"]),

  // Menu items (Food & Drinks)
  menuItems: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    price: v.number(),
    category: v.union(
      v.literal("hot_drinks"),
      v.literal("cold_drinks"),
      v.literal("snacks"),
      v.literal("mains"),
      v.literal("desserts")
    ),
    imageUrl: v.optional(v.string()),
    isAvailable: v.boolean(),
    isPopular: v.optional(v.boolean()),
  }).index("by_category", ["category"]),

  // Tournaments (brackets & leaderboard)
  tournaments: defineTable({
    eventId: v.optional(v.id("events")),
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
    status: v.union(
      v.literal("registration"),
      v.literal("in_progress"),
      v.literal("completed")
    ),
    isActive: v.boolean(),
  }).index("by_status", ["status"]),

  tournamentParticipants: defineTable({
    tournamentId: v.id("tournaments"),
    userId: v.optional(v.id("users")),
    playerName: v.string(),
    seed: v.optional(v.number()),
    wins: v.number(),
    losses: v.number(),
    isEliminated: v.boolean(),
  }).index("by_tournament", ["tournamentId"]),

  tournamentMatches: defineTable({
    tournamentId: v.id("tournaments"),
    round: v.number(),
    matchNumber: v.number(),
    player1Id: v.optional(v.id("tournamentParticipants")),
    player2Id: v.optional(v.id("tournamentParticipants")),
    player1Score: v.optional(v.number()),
    player2Score: v.optional(v.number()),
    winnerId: v.optional(v.id("tournamentParticipants")),
    status: v.union(
      v.literal("pending"),
      v.literal("in_progress"),
      v.literal("completed")
    ),
    tableNumber: v.optional(v.number()),
  })
    .index("by_tournament", ["tournamentId"])
    .index("by_round", ["tournamentId", "round"]),

  // Member tournament achievements (admin-awarded)
  memberAchievements: defineTable({
    userId: v.id("users"),
    tournamentId: v.optional(v.id("tournaments")),
    tournamentTitle: v.string(),
    tournamentDate: v.string(),
    placement: v.number(), // 1 = champion, 2 = runner-up, 3 = third, etc.
    prizeWon: v.optional(v.string()),
    notes: v.optional(v.string()),
    awardedAt: v.string(),
  })
    .index("by_user", ["userId"])
    .index("by_tournament", ["tournamentId"]),

  // Promotions
  promotions: defineTable({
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
    isActive: v.boolean(),
  }).index("by_active", ["isActive"]),

  // Testimonials
  testimonials: defineTable({
    name: v.string(),
    role: v.optional(v.string()),
    text: v.string(),
    rating: v.number(),
    imageUrl: v.optional(v.string()),
    isApproved: v.boolean(),
  }).index("by_approved", ["isApproved"]),

  // Newsletter subscribers
  newsletter: defineTable({
    email: v.string(),
    subscribedAt: v.string(),
    isActive: v.boolean(),
  }).index("by_email", ["email"]),

  // Push notification subscriptions
  pushSubscriptions: defineTable({
    userId: v.optional(v.id("users")),
    endpoint: v.string(),
    keys: v.string(), // JSON string of p256dh + auth
    subscribedAt: v.string(),
    isActive: v.boolean(),
  }).index("by_user", ["userId"]),

  // Notification log
  notifications: defineTable({
    userId: v.optional(v.id("users")),
    title: v.string(),
    body: v.string(),
    type: v.union(
      v.literal("booking_reminder"),
      v.literal("event_alert"),
      v.literal("promotion"),
      v.literal("membership"),
      v.literal("general")
    ),
    isRead: v.boolean(),
    sentAt: v.string(),
  }).index("by_user", ["userId"]),
});

export default schema;
