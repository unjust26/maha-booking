import { useQuery } from "convex/react";
import {
  AlertTriangle,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Clock,
  Crown,
  DollarSign,
  Hash,
  Mail,
  MapPin,
  User,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { api } from "../../convex/_generated/api";

export default function DashboardPage() {
  const myBookings = useQuery(api.bookings.myBookings);
  const membership = useQuery(api.memberships.myMembership);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("all");

  const filtered = myBookings?.filter((b) => filter === "all" || b.status === filter) ?? [];
  const upcomingCount = myBookings?.filter((b) => b.status === "confirmed" && b.date >= new Date().toISOString().split("T")[0]).length ?? 0;
  const completedCount = myBookings?.filter((b) => b.status === "completed").length ?? 0;
  const cancelledCount = myBookings?.filter((b) => b.status === "cancelled").length ?? 0;

  return (
    <div className="container max-w-4xl mx-auto py-8 px-4 space-y-8">
      <h1 className="text-2xl font-bold">My <span className="text-gradient">Dashboard</span></h1>

      {/* Membership Card */}
      {membership?.status === "active" && (
        <div className="glass-card rounded-xl p-5 border-primary/30 glow-border">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                <Crown className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-bold">Member <span className="text-gradient-gold font-mono">{membership.memberId}</span></p>
                <p className="text-xs text-muted-foreground">{membership.daysLeft} days, {membership.hoursLeft} hours remaining</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="bg-green-500/15 border border-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-medium">Active</span>
              <Button size="sm" variant="outline" asChild className="border-primary/30 hover:bg-primary/10 rounded-lg">
                <Link to="/membership">Manage</Link>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { count: upcomingCount, label: "Upcoming", color: "text-primary" },
          { count: completedCount, label: "Completed", color: "text-green-400" },
          { count: cancelledCount, label: "Cancelled", color: "text-red-400" },
        ].map((stat) => (
          <div key={stat.label} className="glass-card rounded-xl py-4 text-center card-hover">
            <p className={`text-3xl font-bold ${stat.color}`}>{stat.count}</p>
            <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Bookings */}
      <div>
        <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
          <h2 className="text-lg font-semibold">My Bookings ({filtered.length})</h2>
          <div className="flex gap-2">
            {["all", "confirmed", "completed", "cancelled"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
                  filter === f
                    ? "bg-primary text-primary-foreground glow-green"
                    : "glass text-muted-foreground hover:text-foreground hover:bg-white/10"
                }`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {!filtered.length ? (
          <div className="glass-card rounded-xl py-12 text-center text-muted-foreground">
            {filter === "all" ? (
              <>No bookings yet. <Link to="/" className="text-primary underline">Book a table!</Link></>
            ) : (
              `No ${filter} bookings.`
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((b) => {
              const isExpanded = expandedId === b._id;
              const isCancelled = b.status === "cancelled";
              const isUpcoming = b.status === "confirmed" && b.date >= new Date().toISOString().split("T")[0];

              return (
                <div
                  key={b._id}
                  className={`glass-card rounded-xl transition-all ${isCancelled ? "opacity-75 border-red-500/20" : ""} ${isUpcoming ? "border-primary/30" : ""}`}
                >
                  <div className="p-5">
                    {/* Main row */}
                    <div
                      className="flex items-center justify-between flex-wrap gap-2 cursor-pointer"
                      onClick={() => setExpandedId(isExpanded ? null : b._id)}
                    >
                      <div className="flex items-center gap-3">
                        <div className="pool-ball bg-primary text-white text-xs">{b.tableNumber}</div>
                        <div>
                          <p className="font-medium">
                            Table #{b.tableNumber}
                            {b.isOpenTable && (
                              <span className="ml-2 text-xs bg-amber-500/15 border border-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full">🔓 Open</span>
                            )}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {b.date} · {b.startTime}–{b.isOpenTable ? "closing" : b.endTime} · {b.isOpenTable ? "Open Table" : `${b.durationHours}hr`}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                            b.status === "confirmed" ? "bg-blue-500/15 border border-blue-500/20 text-blue-400" :
                            b.status === "completed" ? "bg-green-500/15 border border-green-500/20 text-green-400" :
                            b.status === "cancelled" ? "bg-red-500/15 border border-red-500/20 text-red-400" :
                            "bg-yellow-500/15 border border-yellow-500/20 text-yellow-400"
                          }`}>
                            {b.status}
                          </span>
                          <p className="text-sm font-bold mt-1">
                            {b.isOpenTable ? "Pay at venue" : <span className="text-gradient-gold">${b.totalPrice}</span>}
                            {b.isMemberRate && !b.isOpenTable ? " ♛" : ""}
                          </p>
                        </div>
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                      </div>
                    </div>

                    {isCancelled && b.adminNotes && !isExpanded && (
                      <div className="mt-3 bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-sm text-red-400 flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        <span><strong>Reason:</strong> {b.adminNotes}</span>
                      </div>
                    )}

                    {/* Expanded details */}
                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t border-border/20 space-y-3">
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          {[
                            { icon: Hash, label: "Table", value: `#${b.tableNumber}` },
                            { icon: CalendarDays, label: "Date", value: b.date },
                            { icon: Clock, label: "Time", value: `${b.startTime} – ${b.isOpenTable ? "closing" : b.endTime}` },
                            { icon: Clock, label: "Duration", value: b.isOpenTable ? "Open (until close)" : `${b.durationHours} hour${b.durationHours > 1 ? "s" : ""}` },
                            { icon: DollarSign, label: "Rate", value: `$${b.pricePerHour}/hr ${b.isMemberRate ? "(Member)" : "(Standard)"}` },
                            { icon: DollarSign, label: "Total", value: b.isOpenTable ? "Pay at venue" : `$${b.totalPrice}` },
                            ...(b.customerName ? [{ icon: User, label: "Name", value: b.customerName }] : []),
                            ...(b.customerEmail ? [{ icon: Mail, label: "Email", value: b.customerEmail }] : []),
                          ].map((item, i) => (
                            <div key={i} className="flex items-center gap-2">
                              <item.icon className="w-4 h-4 text-primary flex-shrink-0" />
                              <span className="text-muted-foreground">{item.label}:</span>
                              <span className="font-medium">{item.value}</span>
                            </div>
                          ))}
                        </div>

                        {b.adminNotes && (
                          <div className={`rounded-xl p-3 text-sm flex items-start gap-2 ${
                            isCancelled
                              ? "bg-red-500/10 border border-red-500/20 text-red-400"
                              : "glass text-muted-foreground"
                          }`}>
                            <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <span><strong>{isCancelled ? "Cancellation Reason:" : "Admin Note:"}</strong> {b.adminNotes}</span>
                          </div>
                        )}

                        {isUpcoming && (
                          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 text-sm text-amber-400 flex items-start gap-2">
                            <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <span><strong>Reminder:</strong> Please arrive on time. Bookings are automatically revoked if you arrive more than 10 minutes late.</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick actions */}
      <div className="flex gap-3 flex-wrap">
        <Button asChild className="bg-primary hover:bg-primary/90 glow-green rounded-xl h-11">
          <Link to="/">Book a Table</Link>
        </Button>
        {!membership?.status && (
          <Button variant="outline" asChild className="border-primary/30 hover:bg-primary/10 rounded-xl h-11">
            <Link to="/membership">Become a Member</Link>
          </Button>
        )}
      </div>
    </div>
  );
}
