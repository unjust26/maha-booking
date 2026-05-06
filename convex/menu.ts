import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const listByCategory = query({
  args: { category: v.optional(v.string()) },
  handler: async (ctx, { category }) => {
    const all = await ctx.db.query("menuItems").collect();
    const available = all.filter((m) => m.isAvailable);
    if (category && category !== "all") {
      return available.filter((m) => m.category === category);
    }
    return available;
  },
});

export const listAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("menuItems").collect();
  },
});

export const create = mutation({
  args: {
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
    isPopular: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("menuItems", { ...args, isAvailable: true });
  },
});

export const update = mutation({
  args: {
    id: v.id("menuItems"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    price: v.optional(v.number()),
    category: v.optional(v.union(
      v.literal("hot_drinks"),
      v.literal("cold_drinks"),
      v.literal("snacks"),
      v.literal("mains"),
      v.literal("desserts")
    )),
    isAvailable: v.optional(v.boolean()),
    isPopular: v.optional(v.boolean()),
  },
  handler: async (ctx, { id, ...fields }) => {
    const updates: Record<string, any> = {};
    for (const [k, val] of Object.entries(fields)) {
      if (val !== undefined) updates[k] = val;
    }
    await ctx.db.patch(id, updates);
  },
});

export const remove = mutation({
  args: { id: v.id("menuItems") },
  handler: async (ctx, { id }) => {
    await ctx.db.delete(id);
  },
});

export const seed = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("menuItems").first();
    if (existing) return;

    const items = [
      // Hot Drinks
      { name: "Espresso", description: "Rich single shot", price: 3.5, category: "hot_drinks" as const, isPopular: true },
      { name: "Cappuccino", description: "Espresso with steamed milk foam", price: 4.5, category: "hot_drinks" as const, isPopular: true },
      { name: "Latte", description: "Smooth espresso with milk", price: 4.5, category: "hot_drinks" as const },
      { name: "Hot Chocolate", description: "Creamy Belgian chocolate", price: 4.0, category: "hot_drinks" as const },
      { name: "Green Tea", description: "Premium Japanese green tea", price: 3.0, category: "hot_drinks" as const },
      // Cold Drinks
      { name: "Iced Latte", description: "Espresso over ice with milk", price: 5.0, category: "cold_drinks" as const, isPopular: true },
      { name: "Fresh Orange Juice", description: "Freshly squeezed", price: 4.5, category: "cold_drinks" as const },
      { name: "Mango Smoothie", description: "Blended mango with yogurt", price: 5.5, category: "cold_drinks" as const },
      { name: "Soft Drinks", description: "Coke, Sprite, Fanta", price: 2.5, category: "cold_drinks" as const },
      { name: "Mineral Water", description: "Still or sparkling", price: 2.0, category: "cold_drinks" as const },
      // Snacks
      { name: "French Fries", description: "Crispy golden fries with ketchup", price: 4.0, category: "snacks" as const, isPopular: true },
      { name: "Chicken Wings", description: "6pc buffalo or BBQ", price: 7.0, category: "snacks" as const, isPopular: true },
      { name: "Nachos", description: "Tortilla chips with cheese & salsa", price: 6.0, category: "snacks" as const },
      { name: "Spring Rolls", description: "Crispy vegetable spring rolls (4pc)", price: 5.0, category: "snacks" as const },
      // Mains
      { name: "Club Sandwich", description: "Triple-decker with chicken, bacon, lettuce", price: 8.5, category: "mains" as const, isPopular: true },
      { name: "Beef Burger", description: "Angus patty with cheese & fries", price: 10.0, category: "mains" as const },
      { name: "Chicken Wrap", description: "Grilled chicken with veggies", price: 8.0, category: "mains" as const },
      { name: "Fish & Chips", description: "Battered fish with fries & tartar sauce", price: 9.5, category: "mains" as const },
      // Desserts
      { name: "Chocolate Brownie", description: "Warm with vanilla ice cream", price: 5.5, category: "desserts" as const },
      { name: "Cheesecake", description: "Classic New York cheesecake", price: 5.0, category: "desserts" as const },
      { name: "Ice Cream Sundae", description: "3 scoops with toppings", price: 6.0, category: "desserts" as const },
    ];

    for (const item of items) {
      await ctx.db.insert("menuItems", { ...item, isAvailable: true });
    }
  },
});
