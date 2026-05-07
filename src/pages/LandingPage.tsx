import { useConvexAuth, useMutation, useQuery } from "convex/react";
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Clock,
  Crown,
  Mail,
  Sparkles,
  Star,
  Trophy,
  User,
  Users,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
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

/* ---------- Animated Counter ---------- */
function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const duration = 2000;
          const steps = 60;
          const increment = target / steps;
          let current = 0;
          const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
              setCount(target);
              clearInterval(timer);
            } else {
              setCount(Math.floor(current));
            }
          }, duration / steps);
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  return <div ref={ref} className="text-4xl md:text-5xl font-bold text-gradient-gold">{count}{suffix}</div>;
}

/* ---------- Floating Pool Balls ---------- */
function FloatingBalls() {
  const balls = [
    { num: 1, color: "bg-yellow-400", x: "10%", y: "20%", delay: "0s", size: "3rem" },
    { num: 8, color: "bg-gray-900", x: "85%", y: "15%", delay: "1s", size: "3.5rem" },
    { num: 3, color: "bg-red-500", x: "75%", y: "70%", delay: "2s", size: "2.5rem" },
    { num: 6, color: "bg-green-600", x: "15%", y: "75%", delay: "0.5s", size: "2rem" },
    { num: 12, color: "bg-purple-600", x: "50%", y: "10%", delay: "1.5s", size: "2rem" },
  ];

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {balls.map((ball) => (
        <div
          key={ball.num}
          className={`absolute rounded-full ${ball.color} flex items-center justify-center text-white font-bold text-xs opacity-15 animate-float`}
          style={{
            left: ball.x,
            top: ball.y,
            width: ball.size,
            height: ball.size,
            animationDelay: ball.delay,
            animationDuration: `${6 + Math.random() * 4}s`,
          }}
        >
          {ball.num}
        </div>
      ))}
    </div>
  );
}

export default function LandingPage() {
  const { isAuthenticated } = useConvexAuth();
  const navigate = useNavigate();

  const seedTables = useMutation(api.poolTables.seed);
  useEffect(() => { seedTables().catch(() => {}); }, [seedTables]);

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

  const isOpenTable = duration === 0;
  const endTime = startTime
    ? (() => {
        const [h, m] = startTime.split(":").map(Number);
        const endH = isOpenTable ? OPERATING_HOURS.close : h + duration;
        return `${String(endH).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
      })()
    : "";

  const availability = useQuery(
    api.poolTables.getAvailability,
    date && startTime && endTime ? { date, startTime, endTime } : "skip"
  );
  const liveAvailability = useQuery(api.poolTables.getLiveAvailability);
  const membership = useQuery(api.memberships.myMembership, isAuthenticated ? {} : "skip");
  const isMember = membership?.status === "active";
  const createBooking = useMutation(api.bookings.create);

  const handleBook = async () => {
    if (!isAuthenticated) { navigate("/login"); return; }
    if (!selectedTable || !date || !startTime) return;
    if (!customerName.trim()) { setError("Please enter your name for the booking."); return; }
    if (!customerEmail.trim() || !customerEmail.includes("@")) { setError("Please enter a valid email for booking notifications."); return; }
    setIsSubmitting(true);
    setError("");
    try {
      await createBooking({
        tableId: selectedTable, date, startTime, durationHours: duration,
        customerName: customerName.trim() || undefined,
        customerEmail: customerEmail.trim() || undefined,
      });
      setSuccess(true);
    } catch (e: any) { setError(e.message || "Failed to book."); }
    finally { setIsSubmitting(false); }
  };

  const today = new Date().toISOString().split("T")[0];
  const timeSlots = generateTimeSlots();
  const pricePerHour = isMember ? MEMBER_RATE : NON_MEMBER_RATE;

  if (success) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <div className="glass-card rounded-2xl max-w-md w-full text-center p-8 space-y-4 animate-fade-up">
          <div className="mx-auto w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center glow-green">
            <CheckCircle2 className="w-10 h-10 text-green-400" />
          </div>
          <h2 className="text-3xl font-bold text-gradient">Booking Confirmed! 🎱</h2>
          <p className="text-muted-foreground">Your table is reserved. We'll see you there!</p>
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 text-sm text-amber-400 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>Bookings are revoked if you arrive more than 10 minutes late.</span>
          </div>
          <div className="pt-4 space-y-3">
            <Button onClick={() => { setSuccess(false); setSelectedTable(null); setCustomerName(""); setCustomerEmail(""); }} className="w-full h-12 text-base bg-primary hover:bg-primary/90">
              Book Another Table
            </Button>
            {isAuthenticated && (
              <Button variant="outline" asChild className="w-full h-11 border-primary/30 hover:bg-primary/10">
                <Link to="/dashboard">View My Bookings</Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* ===== CINEMATIC HERO ===== */}
      <section className="relative py-20 md:py-32 overflow-hidden hero-pattern">
        <FloatingBalls />

        {/* Ambient glow orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[120px] animate-glow-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-amber-500/15 rounded-full blur-[100px] animate-glow-pulse" style={{ animationDelay: "2s" }} />

        <div className="container max-w-4xl mx-auto text-center relative z-10 space-y-8">
          {/* Badge */}
          <div className="animate-fade-up inline-flex items-center gap-2 bg-primary/15 border border-primary/30 text-primary px-5 py-2 rounded-full text-sm font-medium glow-border">
            <Sparkles className="w-4 h-4" />
            Book Online — Fast & Easy
          </div>

          {/* Main heading */}
          <div className="animate-fade-up delay-200">
            <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-[1.1]">
              Your Table
              <br />
              <span className="text-gradient">Awaits</span>
            </h1>
          </div>

          {/* Subtitle */}
          <p className="animate-fade-up delay-300 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            9 premium pool tables, craft drinks, and a community of players.
            Reserve your spot in seconds.
          </p>

          {/* Pricing pills */}
          <div className="animate-fade-up delay-400 flex flex-wrap justify-center gap-4">
            <div className="glass-card rounded-xl px-6 py-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                <Clock className="w-5 h-5 text-muted-foreground" />
              </div>
              <div className="text-left">
                <p className="text-xs text-muted-foreground">Non-Members</p>
                <p className="text-lg font-bold">${NON_MEMBER_RATE}<span className="text-sm font-normal text-muted-foreground">/hr</span></p>
              </div>
            </div>
            <div className="glass-card rounded-xl px-6 py-3 flex items-center gap-3 border-primary/30 glow-border">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                <Crown className="w-5 h-5 text-primary" />
              </div>
              <div className="text-left">
                <p className="text-xs text-primary">Members</p>
                <p className="text-lg font-bold">${MEMBER_RATE}<span className="text-sm font-normal text-muted-foreground">/hr</span></p>
              </div>
            </div>
          </div>

          {/* CTA buttons */}
          <div className="animate-fade-up delay-500 flex flex-wrap justify-center gap-4 pt-2">
            <Button size="lg" className="h-14 px-8 text-base font-semibold bg-primary hover:bg-primary/90 glow-green" asChild>
              <a href="#booking">
                <CalendarDays className="w-5 h-5 mr-2" />
                Book a Table
              </a>
            </Button>
            <Button size="lg" variant="outline" className="h-14 px-8 text-base border-primary/30 hover:bg-primary/10" asChild>
              <Link to="/membership">
                <Crown className="w-5 h-5 mr-2" />
                Become a Member
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ===== STATS BAR ===== */}
      <section className="py-16 border-y border-border/50">
        <div className="container max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: 9, suffix: "", label: "Pool Tables", icon: Zap },
              { value: 100, suffix: "+", label: "Active Members", icon: Users },
              { value: 50, suffix: "+", label: "Tournaments Hosted", icon: Trophy },
              { value: 5, suffix: ".0", label: "Star Rating", icon: Star },
            ].map((stat, i) => (
              <div key={i} className="text-center space-y-2">
                <stat.icon className="w-6 h-6 text-primary mx-auto mb-1" />
                <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== LIVE TABLE AVAILABILITY ===== */}
      <section className="py-16">
        <div className="container max-w-4xl mx-auto">
          <div className="text-center mb-10 space-y-3">
            <div className="section-divider text-primary text-sm font-medium">
              LIVE STATUS
            </div>
            <h2 className="text-3xl md:text-4xl font-bold">
              Table <span className="text-gradient">Availability</span>
            </h2>
            <p className="text-muted-foreground">Real-time status of all 9 tables</p>
          </div>

          <div className="glass-card rounded-2xl p-6 md:p-8">
            {liveAvailability === undefined ? (
              <p className="text-center text-muted-foreground">Loading...</p>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-4">
                {liveAvailability.map((table, i) => (
                  <div
                    key={table._id}
                    className={`animate-fade-up relative flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all duration-500 card-hover ${
                      table.isOccupied
                        ? "border-red-500/40 bg-red-500/5"
                        : "border-green-500/40 bg-green-500/5 glow-border"
                    }`}
                    style={{ animationDelay: `${i * 80}ms` }}
                  >
                    {/* Status dot */}
                    <div className="absolute top-2 right-2">
                      <span className={`relative flex h-2.5 w-2.5 ${table.isOccupied ? "" : ""}`}>
                        {!table.isOccupied && (
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                        )}
                        <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${table.isOccupied ? "bg-red-500" : "bg-green-500"}`} />
                      </span>
                    </div>

                    <div className={`pool-ball ${table.isOccupied ? "bg-red-600 text-white" : "bg-green-600 text-white"}`}>
                      {table.number}
                    </div>
                    <span className="font-semibold text-sm mt-2">Table {table.number}</span>
                    <span className={`text-xs mt-0.5 font-medium ${
                      table.isOccupied ? "text-red-400" : "text-green-400"
                    }`}>
                      {table.isOccupied ? "In Use" : "Available"}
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
          </div>
        </div>
      </section>

      {/* ===== BOOKING FORM ===== */}
      <section id="booking" className="py-16 scroll-mt-20">
        <div className="container max-w-3xl mx-auto">
          <div className="text-center mb-10 space-y-3">
            <div className="section-divider text-primary text-sm font-medium">
              RESERVE NOW
            </div>
            <h2 className="text-3xl md:text-4xl font-bold">
              Book Your <span className="text-gradient">Table</span>
            </h2>
          </div>

          <div className="glass-card rounded-2xl p-6 md:p-8 space-y-6">
            {!isAuthenticated && (
              <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 text-sm text-center">
                📝 You need an account to book a table.{" "}
                <Link to="/signup" className="text-primary underline font-medium">Sign up free</Link>{" "}
                or{" "}
                <Link to="/login" className="text-primary underline font-medium">log in</Link>{" "}
                to continue.
              </div>
            )}

            <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 text-sm text-amber-400 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span><strong>Arrival policy:</strong> Bookings will be automatically revoked if you arrive more than 10 minutes late.</span>
            </div>

            {/* Date + Time + Duration */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-1.5">
                  <CalendarDays className="w-4 h-4 text-primary" /> Date *
                </label>
                <input
                  type="date"
                  value={date}
                  min={today}
                  onChange={(e) => { setDate(e.target.value); setSelectedTable(null); }}
                  onClick={(e) => (e.target as HTMLInputElement).showPicker?.()}
                  className="flex h-11 w-full rounded-xl border border-border/50 bg-background/50 px-3 py-2 text-sm cursor-pointer hover:border-primary/50 transition-colors focus:border-primary focus:ring-1 focus:ring-primary/50"
                  style={{ colorScheme: "dark" }}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-primary" /> Start Time *
                </label>
                <select
                  value={startTime}
                  onChange={(e) => { setStartTime(e.target.value); setSelectedTable(null); }}
                  className="flex h-11 w-full rounded-xl border border-border/50 bg-background/50 px-3 py-2 text-sm hover:border-primary/50 transition-colors focus:border-primary focus:ring-1 focus:ring-primary/50"
                >
                  <option value="">Select time</option>
                  {timeSlots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-primary" /> Duration *
                </label>
                <select
                  value={duration}
                  onChange={(e) => { setDuration(Number(e.target.value)); setSelectedTable(null); }}
                  className="flex h-11 w-full rounded-xl border border-border/50 bg-background/50 px-3 py-2 text-sm hover:border-primary/50 transition-colors focus:border-primary focus:ring-1 focus:ring-primary/50"
                >
                  {[1, 2, 3, 4].map((h) => <option key={h} value={h}>{h} hour{h > 1 ? "s" : ""}</option>)}
                  <option value={0}>🔓 Open Table (until close)</option>
                </select>
              </div>
            </div>

            {/* Name & Email */}
            {isAuthenticated && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-1.5">
                    <User className="w-4 h-4 text-primary" /> Your Name *
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter your full name"
                    maxLength={50}
                    className="flex h-11 w-full rounded-xl border border-border/50 bg-background/50 px-3 py-2 text-sm hover:border-primary/50 transition-colors focus:border-primary focus:ring-1 focus:ring-primary/50"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-primary" /> Email *
                  </label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="For booking notifications"
                    className="flex h-11 w-full rounded-xl border border-border/50 bg-background/50 px-3 py-2 text-sm hover:border-primary/50 transition-colors focus:border-primary focus:ring-1 focus:ring-primary/50"
                  />
                </div>
                <p className="text-xs text-muted-foreground sm:col-span-2">
                  We'll email you booking confirmations and any updates from the admin.
                </p>
              </div>
            )}

            {/* Table selection */}
            {date && startTime && (
              <div className="space-y-4">
                <label className="text-sm font-medium">Choose Your Table</label>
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
                          relative flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all duration-300
                          ${!table.isAvailable
                            ? "border-muted/30 bg-muted/10 opacity-40 cursor-not-allowed"
                            : selectedTable === table._id
                              ? "border-primary bg-primary/15 glow-green scale-105"
                              : "border-border/50 hover:border-primary/50 cursor-pointer card-hover"
                          }
                        `}
                      >
                        <div className={`pool-ball text-xs ${
                          !table.isAvailable ? "bg-gray-600" :
                          selectedTable === table._id ? "bg-primary" : "bg-green-600"
                        } text-white`}>
                          {table.number}
                        </div>
                        <span className="font-semibold text-sm mt-2">Table {table.number}</span>
                        <span className={`text-xs mt-0.5 ${
                          table.isAvailable ? "text-green-400" : "text-red-400"
                        }`}>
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
              <div className="glass rounded-xl p-5 space-y-3 border border-primary/20">
                <h4 className="font-semibold text-sm text-primary flex items-center gap-2">
                  <Sparkles className="w-4 h-4" /> Booking Summary
                </h4>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Table</span>
                  <span>#{availability?.find((t) => t._id === selectedTable)?.number}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Date & Time</span>
                  <span>{date} · {startTime} – {isOpenTable ? "closing" : endTime}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Duration</span>
                  <span>{isOpenTable ? "🔓 Open Table" : `${duration} hour${duration > 1 ? "s" : ""}`}</span>
                </div>
                {!isOpenTable && (
                  <>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Rate</span>
                      <span className="flex items-center gap-1">
                        {isMember && <Crown className="w-3 h-3 text-primary" />}
                        ${pricePerHour}/hr {isMember ? "(Member)" : ""}
                      </span>
                    </div>
                    <hr className="border-border/30" />
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span className="text-gradient-gold">${pricePerHour * duration}</span>
                    </div>
                  </>
                )}
                {isOpenTable && (
                  <>
                    <hr className="border-border/30" />
                    <p className="text-xs text-muted-foreground">
                      🔓 Open table — price calculated on actual hours ({isMember ? `$${MEMBER_RATE}` : `$${NON_MEMBER_RATE}`}/hr).
                    </p>
                  </>
                )}
                {!isMember && isAuthenticated && !isOpenTable && (
                  <p className="text-xs text-primary/80">
                    💡 <Link to="/membership" className="underline">Become a member</Link> to save ${(NON_MEMBER_RATE - MEMBER_RATE) * duration} on this booking!
                  </p>
                )}
              </div>
            )}

            {error && (
              <div className="bg-destructive/10 text-destructive text-sm p-4 rounded-xl border border-destructive/20">
                {error}
              </div>
            )}

            <Button
              onClick={handleBook}
              disabled={!selectedTable || !date || !startTime || isSubmitting}
              className="w-full h-14 text-base font-semibold bg-primary hover:bg-primary/90 glow-green rounded-xl"
              size="lg"
            >
              {!isAuthenticated ? "Sign In to Book" : isSubmitting ? "Booking..." : "Confirm Booking →"}
            </Button>

            {!isAuthenticated && (
              <p className="text-center text-sm text-muted-foreground">
                You need an account to book.{" "}
                <Link to="/signup" className="text-primary underline">Create one</Link> — it's free!
              </p>
            )}
          </div>

          {/* Membership CTA */}
          {!isMember && (
            <div className="mt-8 glass-card rounded-2xl p-6 md:p-8 border-primary/20 glow-border">
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="flex-shrink-0">
                  <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center glow-green">
                    <Trophy className="w-8 h-8 text-primary" />
                  </div>
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <h3 className="text-xl font-bold">Become a <span className="text-gradient">Member</span></h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Pay ${MEMBER_RATE}/hr instead of ${NON_MEMBER_RATE}/hr. Starting from $40/year with an exclusive Pool House shirt!
                  </p>
                </div>
                <Button asChild size="lg" className="bg-primary hover:bg-primary/90 glow-green h-12 px-8">
                  <Link to={isAuthenticated ? "/membership" : "/signup"}>Join Now →</Link>
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ===== WHY CHOOSE US ===== */}
      <section className="py-16 border-t border-border/30">
        <div className="container max-w-5xl mx-auto">
          <div className="text-center mb-12 space-y-3">
            <div className="section-divider text-primary text-sm font-medium">
              WHY POOL HOUSE
            </div>
            <h2 className="text-3xl md:text-4xl font-bold">
              More Than Just a <span className="text-gradient">Game</span>
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: "🎱", title: "Premium Tables", desc: "9 regulation-size tables with tournament-grade felt and equipment." },
              { icon: "☕", title: "Craft Cafe", desc: "Freshly brewed coffee, cold drinks, and delicious bites to fuel your game." },
              { icon: "🏆", title: "Weekly Tournaments", desc: "Compete in exciting tournaments with prizes and bragging rights." },
              { icon: "👥", title: "Vibrant Community", desc: "Join 100+ members who share your passion for the game." },
              { icon: "📱", title: "Easy Online Booking", desc: "Reserve your table in seconds. Real-time availability." },
              { icon: "⭐", title: "Member Perks", desc: "Discounted rates, priority booking, and an exclusive Pool House shirt." },
            ].map((feature, i) => (
              <div
                key={i}
                className="animate-fade-up glass-card rounded-2xl p-6 card-hover group"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">{feature.icon}</div>
                <h3 className="text-lg font-bold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
