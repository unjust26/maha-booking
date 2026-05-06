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
import { Card, CardContent } from "@/components/ui/card";
import { api } from "../../convex/_generated/api";

export default function DashboardPage() {
  const myBookings = useQuery(api.bookings.myBookings);
  const membership = useQuery(api.memberships.myMembership);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("all");

  const filtered =
    myBookings?.filter((b) => filter === "all" || b.status === filter) ?? [];

  const upcomingCount =
    myBookings?.filter(
      (b) => b.status === "confirmed" && b.date >= new Date().toISOString().split("T")[0]
    ).length ?? 0;
  const completedCount =
    myBookings?.filter((b) => b.status === "completed").length ?? 0;
  const cancelledCount =
    myBookings?.filter((b) => b.status === "cancelled").length ?? 0;

  return (
    <div className="container max-w-4xl mx-auto py-8 px-4 space-y-8">
      <h1 className="text-2xl font-bold">My Dashboard</h1>

      {/* Membership Card */}
      {membership?.status === "active" && (
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <Crown className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-bold">Member {membership.memberId}</p>
                  <p className="text-xs text-muted-foreground">
                    {membership.daysLeft} days, {membership.hoursLeft} hours remaining
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 px-2 py-0.5 rounded text-xs font-medium">
                  Active
                </span>
                <Button size="sm" variant="outline" asChild>
                  <Link to="/membership">Manage</Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="py-3 text-center">
            <p className="text-2xl font-bold text-primary">{upcomingCount}</p>
            <p className="text-xs text-muted-foreground">Upcoming</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-3 text-center">
            <p className="text-2xl font-bold text-green-600">{completedCount}</p>
            <p className="text-xs text-muted-foreground">Completed</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-3 text-center">
            <p className="text-2xl font-bold text-red-500">{cancelledCount}</p>
            <p className="text-xs text-muted-foreground">Cancelled</p>
          </CardContent>
        </Card>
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
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  filter === f
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {!filtered.length ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              {filter === "all" ? (
                <>
                  No bookings yet.{" "}
                  <Link to="/" className="text-primary underline">
                    Book a table!
                  </Link>
                </>
              ) : (
                `No ${filter} bookings.`
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filtered.map((b) => {
              const isExpanded = expandedId === b._id;
              const isCancelled = b.status === "cancelled";
              const isUpcoming =
                b.status === "confirmed" &&
                b.date >= new Date().toISOString().split("T")[0];

              return (
                <Card
                  key={b._id}
                  className={`transition-all ${
                    isCancelled ? "opacity-75 border-red-500/20" : ""
                  } ${isUpcoming ? "border-primary/30" : ""}`}
                >
                  <CardContent className="py-4">
                    {/* Main row */}
                    <div
                      className="flex items-center justify-between flex-wrap gap-2 cursor-pointer"
                      onClick={() => setExpandedId(isExpanded ? null : b._id)}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">🎱</span>
                        <div>
                          <p className="font-medium">
                            Table #{b.tableNumber}
                            {b.isOpenTable && (
                              <span className="ml-2 text-xs bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 px-1.5 py-0.5 rounded">
                                🔓 Open
                              </span>
                            )}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {b.date} · {b.startTime}–
                            {b.isOpenTable ? "closing" : b.endTime} ·{" "}
                            {b.isOpenTable
                              ? "Open Table"
                              : `${b.durationHours}hr`}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <span
                            className={`text-xs px-2 py-0.5 rounded font-medium ${
                              b.status === "confirmed"
                                ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                                : b.status === "completed"
                                  ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                  : b.status === "cancelled"
                                    ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                    : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                            }`}
                          >
                            {b.status}
                          </span>
                          <p className="text-sm font-bold mt-1">
                            {b.isOpenTable
                              ? "Pay at venue"
                              : `$${b.totalPrice}`}
                            {b.isMemberRate && !b.isOpenTable ? " ♛" : ""}
                          </p>
                        </div>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-muted-foreground" />
                        )}
                      </div>
                    </div>

                    {/* Cancellation/admin notice (always visible if cancelled) */}
                    {isCancelled && b.adminNotes && !isExpanded && (
                      <div className="mt-3 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800/30 rounded-lg p-3 text-sm text-red-700 dark:text-red-400 flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        <span>
                          <strong>Reason:</strong> {b.adminNotes}
                        </span>
                      </div>
                    )}

                    {/* Expanded details */}
                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t border-border space-y-3">
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div className="flex items-center gap-2">
                            <Hash className="w-4 h-4 text-muted-foreground" />
                            <span className="text-muted-foreground">Table:</span>
                            <span className="font-medium">#{b.tableNumber}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <CalendarDays className="w-4 h-4 text-muted-foreground" />
                            <span className="text-muted-foreground">Date:</span>
                            <span className="font-medium">{b.date}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-muted-foreground" />
                            <span className="text-muted-foreground">Time:</span>
                            <span className="font-medium">
                              {b.startTime} – {b.isOpenTable ? "closing" : b.endTime}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-muted-foreground" />
                            <span className="text-muted-foreground">Duration:</span>
                            <span className="font-medium">
                              {b.isOpenTable
                                ? "Open (until close)"
                                : `${b.durationHours} hour${b.durationHours > 1 ? "s" : ""}`}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <DollarSign className="w-4 h-4 text-muted-foreground" />
                            <span className="text-muted-foreground">Rate:</span>
                            <span className="font-medium">
                              ${b.pricePerHour}/hr{" "}
                              {b.isMemberRate ? (
                                <span className="text-primary">(Member)</span>
                              ) : (
                                "(Standard)"
                              )}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <DollarSign className="w-4 h-4 text-muted-foreground" />
                            <span className="text-muted-foreground">Total:</span>
                            <span className="font-bold">
                              {b.isOpenTable ? "Pay at venue" : `$${b.totalPrice}`}
                            </span>
                          </div>
                          {b.customerName && (
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4 text-muted-foreground" />
                              <span className="text-muted-foreground">Name:</span>
                              <span className="font-medium">{b.customerName}</span>
                            </div>
                          )}
                          {b.customerEmail && (
                            <div className="flex items-center gap-2">
                              <Mail className="w-4 h-4 text-muted-foreground" />
                              <span className="text-muted-foreground">Email:</span>
                              <span className="font-medium">{b.customerEmail}</span>
                            </div>
                          )}
                        </div>

                        {/* Admin notes / cancellation reason */}
                        {b.adminNotes && (
                          <div
                            className={`rounded-lg p-3 text-sm flex items-start gap-2 ${
                              isCancelled
                                ? "bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800/30 text-red-700 dark:text-red-400"
                                : "bg-muted/50 border border-border text-muted-foreground"
                            }`}
                          >
                            <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <span>
                              <strong>
                                {isCancelled ? "Cancellation Reason:" : "Admin Note:"}
                              </strong>{" "}
                              {b.adminNotes}
                            </span>
                          </div>
                        )}

                        {/* Late arrival reminder for upcoming bookings */}
                        {isUpcoming && (
                          <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 text-sm text-amber-700 dark:text-amber-400 flex items-start gap-2">
                            <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <span>
                              <strong>Reminder:</strong> Please arrive on time.
                              Bookings are automatically revoked if you arrive
                              more than 10 minutes late.
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick actions */}
      <div className="flex gap-3 flex-wrap">
        <Button asChild>
          <Link to="/">Book a Table</Link>
        </Button>
        {!membership?.status && (
          <Button variant="outline" asChild>
            <Link to="/membership">Become a Member</Link>
          </Button>
        )}
      </div>
    </div>
  );
}
