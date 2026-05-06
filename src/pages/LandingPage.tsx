import { useConvexAuth, useMutation, useQuery } from "convex/react";
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Clock,
  Crown,
  Mail,
  Sparkles,
  Trophy,
  User,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MEMBER_RATE, NON_MEMBER_RATE, OPERATING_HOURS } from "@/lib/constants";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

function generateTimeSlots() {
  const slots: string[] = [];
  for (let h = OPERATING_HOURS.open; h < OPERATING_HOURS.close; h++) {
    slots.push(`${String(h).padStart(2, "0")}:00`);
  }
  return slots;
}

export default function LandingPage() {
  const { isAuthenticated } = useConvexAuth();
  const navigate = useNavigate();

  // Seed tables on first load
  const seedTables = useMutation(api.poolTables.seed);
  useEffect(() => {
    seedTables().catch(() => {});
  }, [seedTables]);

  // Booking state
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [duration, setDuration] = useState(1);
  const [selectedTable, setSelectedTable] = useState<Id<"poolTables"> | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Calculate end time (duration 0 = open table until closing)
  const isOpenTable = duration === 0;

  const endTime = startTime
    ? (() => {
        const [h, m] = startTime.split(":").map(Number);
        const endH = isOpenTable ? OPERATING_HOURS.close : h + duration;
        return `${String(endH).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
      })()
    : "";

  // Query availability when date and time are selected
  const availability = useQuery(
    api.poolTables.getAvailability,
    date && startTime && endTime ? { date, startTime, endTime } : "skip"
  );

  // Live availability (always running)
  const liveAvailability = useQuery(api.poolTables.getLiveAvailability);

  // Membership check
  const membership = useQuery(
    api.memberships.myMembership,
    isAuthenticated ? {} : "skip"
  );
  const isMember = membership?.status === "active";

  const createBooking = useMutation(api.bookings.create);

  const handleBook = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    if (!selectedTable || !date || !startTime) return;
    if (!customerName.trim()) {
      setError("Please enter your name for the booking.");
      return;
    }
    if (!customerEmail.trim() || !customerEmail.includes("@")) {
      setError("Please enter a valid email for booking notifications.");
      return;
    }

    setIsSubmitting(true);
    setError("");
    try {
      await createBooking({
        tableId: selectedTable,
        date,
        startTime,
        durationHours: duration,
        customerName: customerName.trim() || undefined,
        customerEmail: customerEmail.trim() || undefined,
      });
      setSuccess(true);
    } catch (e: any) {
      setError(e.message || "Failed to book. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const today = new Date().toISOString().split("T")[0];
  const timeSlots = generateTimeSlots();
  const pricePerHour = isMember ? MEMBER_RATE : NON_MEMBER_RATE;

  if (success) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center">
          <CardContent className="pt-8 pb-8 space-y-4">
            <div className="mx-auto w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold">Booking Confirmed! 🎱</h2>
            <p className="text-muted-foreground">
              Your pool table has been booked. See you there!
            </p>
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 text-sm text-amber-700 dark:text-amber-400 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>Please arrive on time. Bookings are automatically revoked if you arrive more than 10 minutes late.</span>
            </div>
            <div className="pt-4 space-y-2">
              <Button onClick={() => { setSuccess(false); setSelectedTable(null); setCustomerName(""); setCustomerEmail(""); }} className="w-full">
                Book Another Table
              </Button>
              {isAuthenticated && (
                <Button variant="outline" asChild className="w-full">
                  <Link to="/dashboard">View My Bookings</Link>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh]">
      {/* Hero */}
      <section className="py-12 md:py-20 text-center">
        <div className="container max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-medium">
            <Sparkles className="w-4 h-4" />
            Book Online — Fast & Easy
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            Book Your
            <span className="text-primary block">Pool Table</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            9 tables available. Pick your table, date, and time — we'll handle the rest.
            Members get discounted rates!
          </p>

          {/* Pricing badges */}
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <div className="flex items-center gap-2 bg-muted px-4 py-2 rounded-lg">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm">Non-members: <strong>${NON_MEMBER_RATE}/hr</strong></span>
            </div>
            <div className="flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-lg">
              <Crown className="w-4 h-4 text-primary" />
              <span className="text-sm">Members: <strong>${MEMBER_RATE}/hr</strong></span>
            </div>
          </div>
        </div>
      </section>

      {/* Live Table Availability */}
      <section className="pb-10">
        <div className="container max-w-3xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500" />
                </span>
                Live Table Availability
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Real-time status of all 9 tables right now
              </p>
            </CardHeader>
            <CardContent>
              {liveAvailability === undefined ? (
                <p className="text-sm text-muted-foreground">Loading...</p>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                  {liveAvailability.map((table) => (
                    <div
                      key={table._id}
                      className={`relative flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${
                        table.isOccupied
                          ? "border-red-500/50 bg-red-500/10"
                          : "border-green-500/50 bg-green-500/10"
                      }`}
                    >
                      <span className="text-xl">🎱</span>
                      <span className="font-semibold text-sm mt-1">Table {table.number}</span>
                      <span
                        className={`text-xs mt-0.5 font-medium ${
                          table.isOccupied
                            ? "text-red-600 dark:text-red-400"
                            : "text-green-600 dark:text-green-400"
                        }`}
                      >
                        {table.isOccupied ? "In Use" : "Open"}
                      </span>
                      {table.isOccupied && table.currentBooking && (
                        <span className="text-[10px] text-muted-foreground mt-0.5">
                          until {table.currentBooking.isOpenTable ? "close" : table.currentBooking.endTime}
                        </span>
                      )}
                      {!table.isOccupied && table.nextBooking && (
                        <span className="text-[10px] text-muted-foreground mt-0.5">
                          next: {table.nextBooking.startTime}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Booking Form */}
      <section className="pb-16">
        <div className="container max-w-3xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-primary" />
                New Booking
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Select your date, time, and preferred table.
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Login prompt for non-authenticated users */}
              {!isAuthenticated && (
                <div className="bg-primary/10 border border-primary/20 rounded-lg p-3 text-sm text-center">
                  📝 You need an account to book a table.{" "}
                  <Link to="/signup" className="text-primary underline font-medium">Sign up free</Link>{" "}
                  or{" "}
                  <Link to="/login" className="text-primary underline font-medium">log in</Link>{" "}
                  to continue. No membership required!
                </div>
              )}

              {/* Late arrival policy */}
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 text-sm text-amber-700 dark:text-amber-400 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>
                  <strong>Arrival policy:</strong> Bookings will be automatically revoked if you arrive more than 10 minutes late. Please be on time!
                </span>
              </div>

              {/* Date + Time + Duration row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-1.5">
                    <CalendarDays className="w-4 h-4 text-muted-foreground" />
                    Date *
                  </label>
                  <input
                    type="date"
                    value={date}
                    min={today}
                    onChange={(e) => { setDate(e.target.value); setSelectedTable(null); }}
                    onClick={(e) => (e.target as HTMLInputElement).showPicker?.()}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm cursor-pointer"
                    style={{ colorScheme: "auto" }}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    Start Time *
                  </label>
                  <select
                    value={startTime}
                    onChange={(e) => { setStartTime(e.target.value); setSelectedTable(null); }}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="">Select time</option>
                    {timeSlots.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    Duration *
                  </label>
                  <select
                    value={duration}
                    onChange={(e) => { setDuration(Number(e.target.value)); setSelectedTable(null); }}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    {[1, 2, 3, 4].map((h) => (
                      <option key={h} value={h}>
                        {h} hour{h > 1 ? "s" : ""}
                      </option>
                    ))}
                    <option value={0}>🔓 Open Table (until close)</option>
                  </select>
                </div>
              </div>

              {/* Name & Email fields */}
              {isAuthenticated && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium flex items-center gap-1.5">
                      <User className="w-4 h-4 text-muted-foreground" />
                      Your Name *
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Enter your full name"
                      maxLength={50}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium flex items-center gap-1.5">
                      <Mail className="w-4 h-4 text-muted-foreground" />
                      Email *
                    </label>
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="For booking notifications"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground sm:col-span-2">
                    We'll email you booking confirmations and any updates from the admin.
                  </p>
                </div>
              )}

              {/* Table selection */}
              {date && startTime && (
                <div className="space-y-3">
                  <label className="text-sm font-medium">Choose a Table</label>
                  {availability === undefined ? (
                    <p className="text-sm text-muted-foreground">Loading availability...</p>
                  ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                      {availability.map((table) => (
                        <button
                          key={table._id}
                          disabled={!table.isAvailable}
                          onClick={() => setSelectedTable(table._id)}
                          className={`
                            relative flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all
                            ${!table.isAvailable
                              ? "border-muted bg-muted/50 opacity-50 cursor-not-allowed"
                              : selectedTable === table._id
                                ? "border-primary bg-primary/10 ring-2 ring-primary/20"
                                : "border-border hover:border-primary/50 cursor-pointer"
                            }
                          `}
                        >
                          <span className="text-2xl">🎱</span>
                          <span className="font-semibold text-sm mt-1">
                            Table {table.number}
                          </span>
                          <span
                            className={`text-xs mt-0.5 ${
                              table.isAvailable
                                ? "text-green-600 dark:text-green-400"
                                : "text-red-500"
                            }`}
                          >
                            {table.isAvailable ? "Available" : "Booked"}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Price summary */}
              {selectedTable && (
                <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                  <h4 className="font-medium text-sm">Booking Summary</h4>
                  <div className="flex justify-between text-sm">
                    <span>Table #{availability?.find((t) => t._id === selectedTable)?.number}</span>
                    <span>{date}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>{startTime} – {isOpenTable ? "closing" : endTime}</span>
                    <span>{isOpenTable ? "🔓 Open Table" : `${duration} hour${duration > 1 ? "s" : ""}`}</span>
                  </div>
                  {!isOpenTable && (
                    <>
                      <div className="flex justify-between text-sm">
                        <span>Rate</span>
                        <span className="flex items-center gap-1">
                          {isMember && <Crown className="w-3 h-3 text-primary" />}
                          ${pricePerHour}/hr {isMember ? "(Member)" : ""}
                        </span>
                      </div>
                      <hr className="border-border" />
                      <div className="flex justify-between font-bold">
                        <span>Total</span>
                        <span>${pricePerHour * duration}</span>
                      </div>
                    </>
                  )}
                  {isOpenTable && (
                    <>
                      <hr className="border-border" />
                      <p className="text-xs text-muted-foreground">
                        🔓 Open table — play as long as you like. Price will be calculated when you finish based on actual hours played ({isMember ? `$${MEMBER_RATE}` : `$${NON_MEMBER_RATE}`}/hr).
                      </p>
                    </>
                  )}
                  {!isMember && isAuthenticated && !isOpenTable && (
                    <p className="text-xs text-muted-foreground">
                      💡 <Link to="/membership" className="text-primary underline">Become a member</Link> to save ${(NON_MEMBER_RATE - MEMBER_RATE) * duration} on this booking!
                    </p>
                  )}
                </div>
              )}

              {error && (
                <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-lg">
                  {error}
                </div>
              )}

              {/* Book button */}
              <Button
                onClick={handleBook}
                disabled={!selectedTable || !date || !startTime || isSubmitting}
                className="w-full h-12 text-base"
                size="lg"
              >
                {!isAuthenticated
                  ? "Sign In to Book"
                  : isSubmitting
                    ? "Booking..."
                    : "Confirm Booking →"}
              </Button>

              {!isAuthenticated && (
                <p className="text-center text-sm text-muted-foreground">
                  You need an account to book.{" "}
                  <Link to="/signup" className="text-primary underline">
                    Create one
                  </Link>{" "}
                  — it's free!
                </p>
              )}
            </CardContent>
          </Card>

          {/* Membership CTA */}
          {!isMember && (
            <Card className="mt-6 border-primary/30 bg-primary/5">
              <CardContent className="pt-6 pb-6">
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <Trophy className="w-6 h-6 text-primary" />
                    </div>
                  </div>
                  <div className="flex-1 text-center sm:text-left">
                    <h3 className="font-bold text-lg">Become a Member</h3>
                    <p className="text-sm text-muted-foreground">
                      Pay ${MEMBER_RATE}/hr instead of ${NON_MEMBER_RATE}/hr. Starting from $40/year.
                      Optional Pool House shirt included in the $50 plan!
                    </p>
                  </div>
                  <Button asChild>
                    <Link to={isAuthenticated ? "/membership" : "/signup"}>
                      Join Now
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </section>
    </div>
  );
}
