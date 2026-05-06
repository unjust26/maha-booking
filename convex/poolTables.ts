import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Seed the 9 pool tables
export const seed = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("poolTables").first();
    if (existing) return;

    for (let i = 1; i <= 9; i++) {
      await ctx.db.insert("poolTables", {
        number: i,
        name: `Table ${i}`,
        isActive: true,
      });
    }
  },
});

// List all active tables
export const listActive = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("poolTables")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .collect();
  },
});

// Get live availability right now (for all 9 tables)
export const getLiveAvailability = query({
  args: {},
  handler: async (ctx) => {
    const allTables = await ctx.db
      .query("poolTables")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .collect();

    const now = new Date();
    const today = now.toISOString().split("T")[0];
    const currentHour = now.getUTCHours() + 8; // Brunei is UTC+8
    const currentTime = `${String(currentHour).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

    const bookingsToday = await ctx.db
      .query("bookings")
      .withIndex("by_date", (q) => q.eq("date", today))
      .collect();

    const activeBookings = bookingsToday.filter(
      (b) => b.status !== "cancelled"
    );

    return allTables.map((table) => {
      const tableBookings = activeBookings.filter(
        (b) => b.tableId === table._id
      );

      // Currently occupied = a booking where startTime <= now < endTime
      const currentBooking = tableBookings.find(
        (b) => b.startTime <= currentTime && b.endTime > currentTime
      );

      // Next booking for this table
      const nextBooking = tableBookings
        .filter((b) => b.startTime > currentTime)
        .sort((a, b) => a.startTime.localeCompare(b.startTime))[0];

      return {
        ...table,
        isOccupied: !!currentBooking,
        currentBooking: currentBooking
          ? {
              startTime: currentBooking.startTime,
              endTime: currentBooking.endTime,
              customerName: currentBooking.customerName || "Guest",
              isOpenTable: currentBooking.isOpenTable || false,
            }
          : null,
        nextBooking: nextBooking
          ? { startTime: nextBooking.startTime, endTime: nextBooking.endTime }
          : null,
        todayBookingCount: tableBookings.length,
      };
    });
  },
});

// Get available tables for a specific date and time slot
export const getAvailability = query({
  args: {
    date: v.string(),
    startTime: v.string(),
    endTime: v.string(),
  },
  handler: async (ctx, { date, startTime, endTime }) => {
    const allTables = await ctx.db
      .query("poolTables")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .collect();

    // Get all bookings for this date that aren't cancelled
    const bookingsOnDate = await ctx.db
      .query("bookings")
      .withIndex("by_date", (q) => q.eq("date", date))
      .collect();

    const activeBookings = bookingsOnDate.filter(
      (b) => b.status !== "cancelled"
    );

    // Check each table for conflicts
    const availability = allTables.map((table) => {
      const tableBookings = activeBookings.filter(
        (b) => b.tableId === table._id
      );

      // Check if any booking overlaps with the requested time
      const isBooked = tableBookings.some((b) => {
        return b.startTime < endTime && b.endTime > startTime;
      });

      return {
        ...table,
        isAvailable: !isBooked,
        bookings: tableBookings.map((b) => ({
          startTime: b.startTime,
          endTime: b.endTime,
          status: b.status,
        })),
      };
    });

    return availability;
  },
});
