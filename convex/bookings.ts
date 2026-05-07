import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { internalAction, mutation, query } from "./_generated/server";
import { internal } from "./_generated/api";
import { OPERATING_HOURS } from "./constants";

declare const process: { env: Record<string, string | undefined> };

// Create a new booking (authenticated users only)
export const create = mutation({
  args: {
    tableId: v.id("poolTables"),
    date: v.string(),
    startTime: v.string(),
    durationHours: v.number(), // 0 = open table (until closing)
    customerName: v.optional(v.string()),
    customerEmail: v.optional(v.string()),
  },
  handler: async (ctx, { tableId, date, startTime, durationHours, customerName, customerEmail }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in to book");

    const user = await ctx.db.get(userId);
    if (!user) throw new Error("User not found");

    const table = await ctx.db.get(tableId);
    if (!table) throw new Error("Table not found");

    // Calculate effective duration and end time
    const [h, m] = startTime.split(":").map(Number);
    let effectiveDuration = durationHours;
    if (durationHours === 0) {
      effectiveDuration = OPERATING_HOURS.close - h;
    }
    const endH = h + effectiveDuration;
    const endTime = `${String(endH).padStart(2, "0")}:${String(m).padStart(2, "0")}`;

    // Check for conflicts
    const bookingsOnDate = await ctx.db
      .query("bookings")
      .withIndex("by_table_date", (q) =>
        q.eq("tableId", tableId).eq("date", date)
      )
      .collect();

    const hasConflict = bookingsOnDate.some(
      (b) =>
        b.status !== "cancelled" &&
        b.startTime < endTime &&
        b.endTime > startTime
    );
    if (hasConflict) throw new Error("This table is already booked for that time slot");

    // Check membership for pricing
    const membership = await ctx.db
      .query("memberships")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();

    const isMember =
      membership?.status === "active" && membership.expiryDate >= date;
    const pricePerHour = isMember ? 6 : 8;
    const isOpenTable = durationHours === 0;
    const totalPrice = isOpenTable ? 0 : pricePerHour * effectiveDuration;

    // Resolve customer info
    const resolvedName = customerName?.trim() || (user as any).name || (user as any).email || "Guest";
    const resolvedEmail = customerEmail?.trim() || (user as any).email || "";

    const bookingId = await ctx.db.insert("bookings", {
      userId,
      customerName: resolvedName,
      customerEmail: resolvedEmail,
      tableId,
      tableNumber: table.number,
      date,
      startTime,
      endTime,
      durationHours: effectiveDuration,
      pricePerHour,
      totalPrice,
      isMemberRate: isMember,
      status: "confirmed",
      isOpenTable,
      adminNotes: isOpenTable ? "Open table — customer plays until close" : undefined,
    });

    // Notify admin via Slack
    await ctx.scheduler.runAfter(0, internal.bookings.notifyAdmin, {
      tableNumber: table.number,
      date,
      startTime,
      endTime,
      totalPrice,
      isMember,
      customerName: resolvedName,
      isOpenTable,
    });

    // Send confirmation email to customer
    if (resolvedEmail) {
      const priceInfo = isOpenTable
        ? "Price will be calculated at the venue based on actual hours played."
        : `<strong>Total: $${totalPrice}</strong> (${pricePerHour}/hr × ${effectiveDuration}hr)`;

      await ctx.scheduler.runAfter(0, internal.emailService.sendBookingEmail, {
        to: resolvedEmail,
        subject: "Booking Confirmed",
        heading: "Your Booking is Confirmed! 🎱",
        body: `
          <p>Hi ${resolvedName},</p>
          <p>Your pool table booking has been confirmed. Here are the details:</p>
          <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
            <tr><td style="padding: 8px; border-bottom: 1px solid #eee; color: #888;">Table</td><td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: 600;">#${table.number}</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #eee; color: #888;">Date</td><td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: 600;">${date}</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #eee; color: #888;">Time</td><td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: 600;">${startTime} – ${isOpenTable ? "closing" : endTime}</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #eee; color: #888;">Type</td><td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: 600;">${isOpenTable ? "🔓 Open Table" : `${effectiveDuration} hour${effectiveDuration > 1 ? "s" : ""}`}</td></tr>
          </table>
          <p>${priceInfo}</p>
          <div style="background: #FFF3CD; border: 1px solid #FFEAA7; border-radius: 8px; padding: 12px; margin: 16px 0;">
            <strong>⚠️ Arrival Policy:</strong> Bookings are automatically revoked if you arrive more than 10 minutes late. Please be on time!
          </div>
          <p>See you at the Pool House & Cafe!</p>
        `,
      });
    }

    return bookingId;
  },
});

// Admin: create a booking on behalf of a customer (walk-ins, phone bookings, etc.)
export const adminCreate = mutation({
  args: {
    tableId: v.id("poolTables"),
    date: v.string(),
    startTime: v.string(),
    durationHours: v.number(),
    customerName: v.string(),
    customerEmail: v.optional(v.string()),
    isMemberRate: v.optional(v.boolean()),
    overrideConflicts: v.optional(v.boolean()),
    adminNotes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    const table = await ctx.db.get(args.tableId);
    if (!table) throw new Error("Table not found");

    const [h, m] = args.startTime.split(":").map(Number);
    const isOpenTable = args.durationHours === 0;
    const effectiveDuration = isOpenTable ? OPERATING_HOURS.close - h : args.durationHours;
    const endH = h + effectiveDuration;
    const endTime = `${String(endH).padStart(2, "0")}:${String(m).padStart(2, "0")}`;

    // Check for conflicts
    const bookingsOnDate = await ctx.db
      .query("bookings")
      .withIndex("by_table_date", (q) =>
        q.eq("tableId", args.tableId).eq("date", args.date)
      )
      .collect();

    const conflicts = bookingsOnDate.filter(
      (b) =>
        b.status !== "cancelled" &&
        b.startTime < endTime &&
        b.endTime > args.startTime
    );

    if (conflicts.length > 0) {
      if (args.overrideConflicts) {
        // Cancel conflicting bookings and notify customers
        for (const conflict of conflicts) {
          await ctx.db.patch(conflict._id, {
            status: "cancelled",
            adminNotes: "Cancelled by admin — slot reassigned",
          });
          // Email the cancelled customer
          if (conflict.customerEmail) {
            await ctx.scheduler.runAfter(0, internal.emailService.sendBookingEmail, {
              to: conflict.customerEmail,
              subject: "Booking Cancelled",
              heading: "Your Booking Has Been Cancelled ❌",
              body: `
                <p>Hi ${conflict.customerName || "there"},</p>
                <p>Unfortunately, your pool table booking has been cancelled by the admin due to a scheduling change.</p>
                <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
                  <tr><td style="padding: 6px; color: #888;">Table</td><td style="padding: 6px; font-weight: 600;">#${conflict.tableNumber}</td></tr>
                  <tr><td style="padding: 6px; color: #888;">Date</td><td style="padding: 6px; font-weight: 600;">${conflict.date}</td></tr>
                  <tr><td style="padding: 6px; color: #888;">Time</td><td style="padding: 6px; font-weight: 600;">${conflict.startTime} – ${conflict.endTime}</td></tr>
                </table>
                <p><strong>Reason:</strong> Slot reassigned by admin</p>
                <p>You're welcome to make a new booking for a different time. Sorry for the inconvenience!</p>
              `,
            });
          }
        }
      } else {
        throw new Error(
          `This table is already booked during that time. ${conflicts.length} conflicting booking(s) found. Use "Override" to cancel them and proceed.`
        );
      }
    }

    const pricePerHour = args.isMemberRate ? 6 : 8;
    const totalPrice = isOpenTable ? 0 : pricePerHour * effectiveDuration;

    const bookingId = await ctx.db.insert("bookings", {
      userId,
      customerName: args.customerName,
      customerEmail: args.customerEmail || "",
      tableId: args.tableId,
      tableNumber: table.number,
      date: args.date,
      startTime: args.startTime,
      endTime,
      durationHours: effectiveDuration,
      pricePerHour,
      totalPrice,
      isMemberRate: args.isMemberRate ?? false,
      status: "confirmed",
      isOpenTable,
      adminNotes: args.adminNotes || "Booked by admin",
    });

    // Send confirmation email if customer has email
    if (args.customerEmail) {
      const priceInfo = isOpenTable
        ? "Price will be calculated at the venue."
        : `<strong>Total: $${totalPrice}</strong> ($${pricePerHour}/hr × ${effectiveDuration}hr)`;

      await ctx.scheduler.runAfter(0, internal.emailService.sendBookingEmail, {
        to: args.customerEmail,
        subject: "Booking Confirmed",
        heading: "Your Booking is Confirmed! 🎱",
        body: `
          <p>Hi ${args.customerName},</p>
          <p>A pool table booking has been made for you. Here are the details:</p>
          <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
            <tr><td style="padding: 8px; border-bottom: 1px solid #eee; color: #888;">Table</td><td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: 600;">#${table.number}</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #eee; color: #888;">Date</td><td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: 600;">${args.date}</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #eee; color: #888;">Time</td><td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: 600;">${args.startTime} – ${isOpenTable ? "closing" : endTime}</td></tr>
          </table>
          <p>${priceInfo}</p>
          <div style="background: #FFF3CD; border: 1px solid #FFEAA7; border-radius: 8px; padding: 12px; margin: 16px 0;">
            <strong>⚠️ Arrival Policy:</strong> Bookings are automatically revoked if you arrive more than 10 minutes late.
          </div>
        `,
      });
    }

    return bookingId;
  },
});

// Admin: update a booking (change table, time, date, status)
export const adminUpdate = mutation({
  args: {
    bookingId: v.id("bookings"),
    tableId: v.optional(v.id("poolTables")),
    date: v.optional(v.string()),
    startTime: v.optional(v.string()),
    durationHours: v.optional(v.number()),
    status: v.optional(
      v.union(
        v.literal("pending"),
        v.literal("confirmed"),
        v.literal("completed"),
        v.literal("cancelled")
      )
    ),
    adminNotes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const booking = await ctx.db.get(args.bookingId);
    if (!booking) throw new Error("Booking not found");

    const changes: string[] = [];
    const patch: Record<string, any> = {};

    // Table change
    if (args.tableId && args.tableId !== booking.tableId) {
      const newTable = await ctx.db.get(args.tableId);
      if (!newTable) throw new Error("Table not found");
      patch.tableId = args.tableId;
      patch.tableNumber = newTable.number;
      changes.push(`Table changed from #${booking.tableNumber} to #${newTable.number}`);
    }

    // Date change
    if (args.date && args.date !== booking.date) {
      patch.date = args.date;
      changes.push(`Date changed from ${booking.date} to ${args.date}`);
    }

    // Time / duration change
    if (args.startTime || args.durationHours !== undefined) {
      const newStart = args.startTime || booking.startTime;
      const newDuration = args.durationHours ?? booking.durationHours;
      const [h, m] = newStart.split(":").map(Number);
      const isOpen = newDuration === 0;
      const effDur = isOpen ? OPERATING_HOURS.close - h : newDuration;
      const endH = h + effDur;
      const newEnd = `${String(endH).padStart(2, "0")}:${String(m).padStart(2, "0")}`;

      if (newStart !== booking.startTime) {
        patch.startTime = newStart;
        changes.push(`Start time changed from ${booking.startTime} to ${newStart}`);
      }
      if (newEnd !== booking.endTime) {
        patch.endTime = newEnd;
        patch.durationHours = effDur;
        changes.push(`End time changed from ${booking.endTime} to ${newEnd}`);
      }
      if (!isOpen && !booking.isOpenTable) {
        patch.totalPrice = booking.pricePerHour * effDur;
      }
    }

    // Status change
    if (args.status && args.status !== booking.status) {
      patch.status = args.status;
      changes.push(`Status changed from ${booking.status} to ${args.status}`);
    }

    if (args.adminNotes !== undefined) {
      patch.adminNotes = args.adminNotes;
    }

    if (Object.keys(patch).length === 0) return;

    await ctx.db.patch(args.bookingId, patch);

    // Email notification to customer about the change
    const email = booking.customerEmail;
    if (email && changes.length > 0) {
      const updatedBooking = { ...booking, ...patch };
      const changesList = changes.map((c) => `&bull; ${c}`).join("<br/>");

      await ctx.scheduler.runAfter(0, internal.emailService.sendBookingEmail, {
        to: email,
        subject: args.status === "cancelled" ? "Booking Cancelled" : "Booking Updated",
        heading: args.status === "cancelled" ? "Your Booking Has Been Cancelled ❌" : "Your Booking Has Been Updated ✏️",
        body: `
          <p>Hi ${booking.customerName || "there"},</p>
          <p>${args.status === "cancelled"
            ? "Your pool table booking has been cancelled by the admin."
            : "The admin has made changes to your booking:"
          }</p>
          ${args.status !== "cancelled" ? `<div style="background: #f5f5f5; padding: 12px; border-radius: 8px; margin: 12px 0;">${changesList}</div>` : ""}
          <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
            <tr><td style="padding: 6px; color: #888;">Table</td><td style="padding: 6px; font-weight: 600;">#${updatedBooking.tableNumber}</td></tr>
            <tr><td style="padding: 6px; color: #888;">Date</td><td style="padding: 6px; font-weight: 600;">${updatedBooking.date}</td></tr>
            <tr><td style="padding: 6px; color: #888;">Time</td><td style="padding: 6px; font-weight: 600;">${updatedBooking.startTime} – ${updatedBooking.endTime}</td></tr>
            <tr><td style="padding: 6px; color: #888;">Status</td><td style="padding: 6px; font-weight: 600;">${updatedBooking.status}</td></tr>
          </table>
          ${args.adminNotes ? `<p><strong>Admin note:</strong> ${args.adminNotes}</p>` : ""}
          <p>If you have any questions, please contact us at the venue.</p>
        `,
      });
    }
  },
});

// Admin: cancel a booking (convenience shortcut)
export const adminCancel = mutation({
  args: {
    bookingId: v.id("bookings"),
    reason: v.optional(v.string()),
  },
  handler: async (ctx, { bookingId, reason }) => {
    const booking = await ctx.db.get(bookingId);
    if (!booking) throw new Error("Booking not found");

    await ctx.db.patch(bookingId, {
      status: "cancelled",
      adminNotes: reason || "Cancelled by admin",
    });

    // Email notification
    const email = booking.customerEmail;
    if (email) {
      await ctx.scheduler.runAfter(0, internal.emailService.sendBookingEmail, {
        to: email,
        subject: "Booking Cancelled",
        heading: "Your Booking Has Been Cancelled ❌",
        body: `
          <p>Hi ${booking.customerName || "there"},</p>
          <p>Unfortunately, your pool table booking has been cancelled.</p>
          <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
            <tr><td style="padding: 6px; color: #888;">Table</td><td style="padding: 6px; font-weight: 600;">#${booking.tableNumber}</td></tr>
            <tr><td style="padding: 6px; color: #888;">Date</td><td style="padding: 6px; font-weight: 600;">${booking.date}</td></tr>
            <tr><td style="padding: 6px; color: #888;">Time</td><td style="padding: 6px; font-weight: 600;">${booking.startTime} – ${booking.endTime}</td></tr>
          </table>
          ${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ""}
          <p>You're welcome to make a new booking anytime. Sorry for the inconvenience!</p>
        `,
      });
    }

    // Also notify admin via Slack
    await ctx.scheduler.runAfter(0, internal.bookings.notifyAdmin, {
      tableNumber: booking.tableNumber,
      date: booking.date,
      startTime: booking.startTime,
      endTime: booking.endTime,
      totalPrice: booking.totalPrice,
      isMember: booking.isMemberRate,
      customerName: booking.customerName || "Unknown",
      isOpenTable: booking.isOpenTable,
    });
  },
});

// Admin: get full booking details with user info
export const getFullDetails = query({
  args: { bookingId: v.id("bookings") },
  handler: async (ctx, { bookingId }) => {
    const booking = await ctx.db.get(bookingId);
    if (!booking) return null;

    const user = await ctx.db.get(booking.userId);
    const membership = await ctx.db
      .query("memberships")
      .withIndex("by_user", (q) => q.eq("userId", booking.userId))
      .order("desc")
      .first();

    return {
      ...booking,
      user: user
        ? {
            id: user._id,
            name: (user as any).name || booking.customerName || "Unknown",
            email: (user as any).email || booking.customerEmail || "",
          }
        : null,
      membership: membership
        ? {
            memberId: membership.memberId,
            plan: membership.plan,
            status: new Date(membership.expiryDate) > new Date() ? membership.status : "expired",
            expiryDate: membership.expiryDate,
            shirtName: membership.shirtName,
            shirtSize: membership.shirtSize,
          }
        : null,
    };
  },
});

// List bookings for current user
export const myBookings = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    return await ctx.db
      .query("bookings")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();
  },
});

// Admin: list all bookings with customer info
export const listAll = query({
  args: {},
  handler: async (ctx) => {
    const bookings = await ctx.db.query("bookings").order("desc").collect();

    const enriched = await Promise.all(
      bookings.map(async (b) => {
        const user = await ctx.db.get(b.userId);
        return {
          ...b,
          userName: b.customerName || (user as any)?.name || (user as any)?.email || "Unknown",
          userEmail: b.customerEmail || (user as any)?.email || "",
        };
      })
    );

    return enriched;
  },
});

// Admin: list by status
export const listByStatus = query({
  args: { status: v.string() },
  handler: async (ctx, { status }) => {
    return await ctx.db
      .query("bookings")
      .withIndex("by_status", (q) => q.eq("status", status as any))
      .order("desc")
      .collect();
  },
});

// Admin: update booking status (simple)
export const updateStatus = mutation({
  args: {
    bookingId: v.id("bookings"),
    status: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("completed"),
      v.literal("cancelled")
    ),
    adminNotes: v.optional(v.string()),
  },
  handler: async (ctx, { bookingId, status, adminNotes }) => {
    const update: any = { status };
    if (adminNotes !== undefined) update.adminNotes = adminNotes;
    await ctx.db.patch(bookingId, update);
  },
});

// Stats for admin dashboard
export const stats = query({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("bookings").collect();
    const today = new Date().toISOString().split("T")[0];

    return {
      total: all.length,
      pending: all.filter((b) => b.status === "pending").length,
      confirmed: all.filter((b) => b.status === "confirmed").length,
      completed: all.filter((b) => b.status === "completed").length,
      cancelled: all.filter((b) => b.status === "cancelled").length,
      today: all.filter((b) => b.date === today).length,
      totalRevenue: all
        .filter((b) => b.status !== "cancelled")
        .reduce((sum, b) => sum + b.totalPrice, 0),
    };
  },
});

// Internal: notify admin via Slack
export const notifyAdmin = internalAction({
  args: {
    tableNumber: v.number(),
    date: v.string(),
    startTime: v.string(),
    endTime: v.string(),
    totalPrice: v.number(),
    isMember: v.boolean(),
    customerName: v.string(),
    isOpenTable: v.optional(v.boolean()),
  },
  handler: async (
    _ctx,
    { tableNumber, date, startTime, endTime, totalPrice, isMember, customerName, isOpenTable }
  ) => {
    try {
      const VIKTOR_API_URL = process.env.VIKTOR_SPACES_API_URL!;
      const PROJECT_NAME = process.env.VIKTOR_SPACES_PROJECT_NAME!;
      const PROJECT_SECRET = process.env.VIKTOR_SPACES_PROJECT_SECRET!;

      const memberTag = isMember ? " (Member ✅)" : " (Non-member)";
      const openTag = isOpenTable ? " 🔓 OPEN TABLE" : "";
      const priceInfo = isOpenTable ? "Pay at venue (based on hours played)" : `$${totalPrice}`;
      const message = `🎱 *New Pool Table Booking!*${openTag}\n\n• *Customer:* ${customerName}${memberTag}\n• *Table:* #${tableNumber}\n• *Date:* ${date}\n• *Time:* ${startTime} – ${endTime}${isOpenTable ? " (open)" : ""}\n• *Total:* ${priceInfo}\n\nCheck your admin dashboard for details.`;

      await fetch(`${VIKTOR_API_URL}/tools/send-slack-dm`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${PROJECT_NAME}:${PROJECT_SECRET}`,
        },
        body: JSON.stringify({
          userId: "U0B09GSR9L4",
          message,
        }),
      });
    } catch (e) {
      console.error("Failed to notify admin:", e);
    }
  },
});
