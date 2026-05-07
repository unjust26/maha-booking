import { useMutation, useQuery } from "convex/react";
import {
  Ban,
  CalendarDays,
  Camera,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Clock,
  Crown,
  Edit2,
  Mail,
  Plus,
  Settings,
  Trash2,
  Trophy,
  User,
  Users,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

export default function AdminPage() {
  const [tab, setTab] = useState<"overview" | "bookings" | "members" | "events" | "tournaments" | "gallery">("overview");

  return (
    <div className="container max-w-6xl mx-auto py-8 px-4 space-y-6">
      <h1 className="text-2xl font-bold flex items-center gap-2">
        <Settings className="w-6 h-6 text-primary" /> Admin Dashboard
      </h1>

      {/* Tabs */}
      <div className="flex gap-2 border-b pb-2 overflow-x-auto">
        {[
          { key: "overview", label: "Overview", icon: Users },
          { key: "bookings", label: "Bookings", icon: CalendarDays },
          { key: "members", label: "Members", icon: Crown },
          { key: "events", label: "Events", icon: CalendarDays },
          { key: "tournaments", label: "Tournaments", icon: Trophy },
          { key: "gallery", label: "Gallery", icon: Camera },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key as any)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
              tab === key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {tab === "overview" && <AdminOverview />}
      {tab === "bookings" && <AdminBookings />}
      {tab === "members" && <AdminMembers />}
      {tab === "events" && <AdminEvents />}
      {tab === "tournaments" && <AdminTournaments />}
      {tab === "gallery" && <AdminGallery />}
    </div>
  );
}

/* ───── OVERVIEW ───── */
function AdminOverview() {
  const bookingStats = useQuery(api.bookings.stats);
  const memberStats = useQuery(api.memberships.stats);

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Bookings" value={bookingStats?.total ?? "–"} icon={CalendarDays} />
        <StatCard title="Today's Bookings" value={bookingStats?.today ?? "–"} icon={Clock} />
        <StatCard title="Active Members" value={memberStats?.active ?? "–"} icon={Crown} />
        <StatCard title="Booking Revenue" value={bookingStats ? `$${bookingStats.totalRevenue}` : "–"} icon={Users} />
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Confirmed" value={bookingStats?.confirmed ?? "–"} icon={CheckCircle} />
        <StatCard title="Completed" value={bookingStats?.completed ?? "–"} icon={CheckCircle} />
        <StatCard title="Cancelled" value={bookingStats?.cancelled ?? "–"} icon={Ban} />
        <StatCard title="Member Revenue" value={memberStats ? `$${memberStats.totalRevenue}` : "–"} icon={Crown} />
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon }: { title: string; value: string | number; icon: any }) {
  return (
    <Card>
      <CardContent className="pt-5 pb-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
          </div>
          <Icon className="w-8 h-8 text-primary/20" />
        </div>
      </CardContent>
    </Card>
  );
}

/* ───── BOOKINGS ───── */
function AdminBookings() {
  const bookings = useQuery(api.bookings.listAll);
  const tables = useQuery(api.poolTables.listActive);
  const adminCancel = useMutation(api.bookings.adminCancel);
  const adminUpdate = useMutation(api.bookings.adminUpdate);
  const adminCreateBooking = useMutation(api.bookings.adminCreate);

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [filter, setFilter] = useState<string>("all");
  const [showNewBooking, setShowNewBooking] = useState(false);
  const [newBooking, setNewBooking] = useState({
    tableId: "",
    date: "",
    startTime: "",
    durationHours: "1",
    customerName: "",
    customerEmail: "",
    isMemberRate: false,
    adminNotes: "",
    overrideConflicts: false,
  });
  const [newBookingError, setNewBookingError] = useState("");

  const filtered = bookings?.filter((b) => filter === "all" || b.status === filter) ?? [];

  const handleNewBooking = async () => {
    setNewBookingError("");
    if (!newBooking.tableId || !newBooking.date || !newBooking.startTime || !newBooking.customerName.trim()) {
      setNewBookingError("Please fill in table, date, time, and customer name.");
      return;
    }
    try {
      await adminCreateBooking({
        tableId: newBooking.tableId as Id<"poolTables">,
        date: newBooking.date,
        startTime: newBooking.startTime,
        durationHours: Number(newBooking.durationHours),
        customerName: newBooking.customerName.trim(),
        customerEmail: newBooking.customerEmail.trim() || undefined,
        isMemberRate: newBooking.isMemberRate,
        overrideConflicts: newBooking.overrideConflicts,
        adminNotes: newBooking.adminNotes || undefined,
      });
      setShowNewBooking(false);
      setNewBooking({ tableId: "", date: "", startTime: "", durationHours: "1", customerName: "", customerEmail: "", isMemberRate: false, adminNotes: "", overrideConflicts: false });
    } catch (e: any) {
      setNewBookingError(e.message || "Failed to create booking");
    }
  };

  const handleCancel = async (bookingId: Id<"bookings">) => {
    await adminCancel({ bookingId, reason: cancelReason || undefined });
    setCancelId(null);
    setCancelReason("");
  };

  const handleEdit = async (bookingId: Id<"bookings">) => {
    const updates: any = { bookingId };
    if (editForm.tableId) updates.tableId = editForm.tableId;
    if (editForm.date) updates.date = editForm.date;
    if (editForm.startTime) updates.startTime = editForm.startTime;
    if (editForm.status) updates.status = editForm.status;
    if (editForm.adminNotes !== undefined) updates.adminNotes = editForm.adminNotes;
    await adminUpdate(updates);
    setEditId(null);
    setEditForm({});
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="font-semibold text-lg">All Bookings ({filtered.length})</h2>
        <div className="flex items-center gap-2 flex-wrap">
          <Button size="sm" onClick={() => setShowNewBooking(!showNewBooking)}>
            <Plus className="w-4 h-4 mr-1" /> New Booking
          </Button>
          {["all", "confirmed", "pending", "completed", "cancelled"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                filter === f ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* New Booking Form */}
      {showNewBooking && (
        <Card>
          <CardContent className="pt-4 pb-4 space-y-3">
            <p className="text-sm font-medium">Create Booking (Admin)</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">Table *</label>
                <select
                  value={newBooking.tableId}
                  onChange={(e) => setNewBooking({ ...newBooking, tableId: e.target.value })}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-2 py-1 text-sm"
                >
                  <option value="">Select table</option>
                  {tables?.map((t) => (
                    <option key={t._id} value={t._id}>Table #{t.number}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">Date *</label>
                <input
                  type="date"
                  value={newBooking.date}
                  onChange={(e) => setNewBooking({ ...newBooking, date: e.target.value })}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-2 py-1 text-sm"
                  style={{ colorScheme: "auto" }}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">Start Time *</label>
                <input
                  type="time"
                  value={newBooking.startTime}
                  onChange={(e) => setNewBooking({ ...newBooking, startTime: e.target.value })}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-2 py-1 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">Duration</label>
                <select
                  value={newBooking.durationHours}
                  onChange={(e) => setNewBooking({ ...newBooking, durationHours: e.target.value })}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-2 py-1 text-sm"
                >
                  <option value="0">🔓 Open Table</option>
                  <option value="1">1 hour</option>
                  <option value="2">2 hours</option>
                  <option value="3">3 hours</option>
                  <option value="4">4 hours</option>
                  <option value="5">5 hours</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">Customer Name *</label>
                <input
                  value={newBooking.customerName}
                  onChange={(e) => setNewBooking({ ...newBooking, customerName: e.target.value })}
                  placeholder="Walk-in customer name"
                  className="flex h-9 w-full rounded-md border border-input bg-background px-2 py-1 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">Customer Email</label>
                <input
                  type="email"
                  value={newBooking.customerEmail}
                  onChange={(e) => setNewBooking({ ...newBooking, customerEmail: e.target.value })}
                  placeholder="For notifications (optional)"
                  className="flex h-9 w-full rounded-md border border-input bg-background px-2 py-1 text-sm"
                />
              </div>
            </div>
            <input
              value={newBooking.adminNotes}
              onChange={(e) => setNewBooking({ ...newBooking, adminNotes: e.target.value })}
              placeholder="Admin notes (optional)"
              className="flex h-9 w-full rounded-md border border-input bg-background px-2 py-1 text-sm"
            />
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={newBooking.isMemberRate}
                  onChange={(e) => setNewBooking({ ...newBooking, isMemberRate: e.target.checked })}
                  className="rounded"
                />
                Member rate ($6/hr)
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={newBooking.overrideConflicts}
                  onChange={(e) => setNewBooking({ ...newBooking, overrideConflicts: e.target.checked })}
                  className="rounded"
                />
                ⚠️ Override conflicting bookings (auto-cancel them)
              </label>
            </div>
            {newBookingError && (
              <p className="text-sm text-destructive">{newBookingError}</p>
            )}
            <div className="flex gap-2">
              <Button size="sm" onClick={handleNewBooking}>Create Booking</Button>
              <Button size="sm" variant="ghost" onClick={() => setShowNewBooking(false)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {filtered.length === 0 && (
        <Card><CardContent className="py-8 text-center text-muted-foreground">No bookings found.</CardContent></Card>
      )}

      {filtered.map((b) => (
        <Card key={b._id} className={b.status === "cancelled" ? "opacity-60" : ""}>
          <CardContent className="py-4 space-y-3">
            {/* Header row */}
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🎱</span>
                <div>
                  <p className="font-medium">
                    Table #{b.tableNumber} — {b.userName}
                    {b.isOpenTable && <span className="ml-2 text-xs bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 px-1.5 py-0.5 rounded">🔓 Open</span>}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {b.date} · {b.startTime}–{b.endTime} · {b.isOpenTable ? "Open Table" : `${b.durationHours}hr`}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={b.status} />
                <span className="text-sm font-bold">{b.isOpenTable ? "Pay at venue" : `$${b.totalPrice}`}</span>
                <button onClick={() => setExpandedId(expandedId === b._id ? null : b._id)} className="p-1 rounded hover:bg-muted">
                  {expandedId === b._id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Expanded details */}
            {expandedId === b._id && (
              <div className="border-t pt-3 space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                  <div className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-muted-foreground">Name:</span>
                    <span className="font-medium">{b.userName}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-muted-foreground">Email:</span>
                    <span className="font-medium">{b.userEmail || "N/A"}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Crown className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-muted-foreground">Rate:</span>
                    <span className="font-medium">{b.isMemberRate ? `$${b.pricePerHour}/hr (Member)` : `$${b.pricePerHour}/hr`}</span>
                  </div>
                </div>
                {b.adminNotes && (
                  <div className="text-xs bg-muted rounded p-2">
                    <strong>Admin notes:</strong> {b.adminNotes}
                  </div>
                )}

                {/* Action buttons */}
                {b.status !== "cancelled" && (
                  <div className="flex gap-2 flex-wrap">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditId(editId === b._id ? null : b._id);
                        setEditForm({
                          tableId: b.tableId,
                          date: b.date,
                          startTime: b.startTime,
                          status: b.status,
                          adminNotes: b.adminNotes || "",
                        });
                      }}
                    >
                      <Edit2 className="w-3.5 h-3.5 mr-1" /> Edit
                    </Button>
                    {b.status === "confirmed" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => adminUpdate({ bookingId: b._id, status: "completed" })}
                      >
                        <CheckCircle className="w-3.5 h-3.5 mr-1" /> Mark Complete
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => setCancelId(cancelId === b._id ? null : b._id)}
                    >
                      <Ban className="w-3.5 h-3.5 mr-1" /> Cancel
                    </Button>
                  </div>
                )}

                {/* Edit form */}
                {editId === b._id && (
                  <div className="border rounded-lg p-3 space-y-3 bg-muted/30">
                    <p className="text-sm font-medium">Edit Booking</p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <div className="space-y-1">
                        <label className="text-xs text-muted-foreground">Table</label>
                        <select
                          value={editForm.tableId}
                          onChange={(e) => setEditForm({ ...editForm, tableId: e.target.value })}
                          className="flex h-9 w-full rounded-md border border-input bg-background px-2 py-1 text-sm"
                        >
                          {tables?.map((t) => (
                            <option key={t._id} value={t._id}>Table #{t.number}</option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs text-muted-foreground">Date</label>
                        <input
                          type="date"
                          value={editForm.date}
                          onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                          className="flex h-9 w-full rounded-md border border-input bg-background px-2 py-1 text-sm"
                          style={{ colorScheme: "auto" }}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs text-muted-foreground">Start Time</label>
                        <input
                          type="time"
                          value={editForm.startTime}
                          onChange={(e) => setEditForm({ ...editForm, startTime: e.target.value })}
                          className="flex h-9 w-full rounded-md border border-input bg-background px-2 py-1 text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs text-muted-foreground">Status</label>
                        <select
                          value={editForm.status}
                          onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                          className="flex h-9 w-full rounded-md border border-input bg-background px-2 py-1 text-sm"
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-muted-foreground">Admin Notes</label>
                      <input
                        value={editForm.adminNotes}
                        onChange={(e) => setEditForm({ ...editForm, adminNotes: e.target.value })}
                        placeholder="Optional note (customer will see this in their email)"
                        className="flex h-9 w-full rounded-md border border-input bg-background px-2 py-1 text-sm"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => handleEdit(b._id)}>Save Changes</Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditId(null)}>Cancel</Button>
                    </div>
                    <p className="text-xs text-muted-foreground">📧 Customer will be notified by email about any changes.</p>
                  </div>
                )}

                {/* Cancel confirmation */}
                {cancelId === b._id && (
                  <div className="border border-destructive/30 rounded-lg p-3 space-y-2 bg-destructive/5">
                    <p className="text-sm font-medium text-destructive">Cancel this booking?</p>
                    <input
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      placeholder="Reason for cancellation (optional — customer will see this)"
                      className="flex h-9 w-full rounded-md border border-input bg-background px-2 py-1 text-sm"
                    />
                    <div className="flex gap-2">
                      <Button size="sm" variant="destructive" onClick={() => handleCancel(b._id)}>
                        Confirm Cancel
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => { setCancelId(null); setCancelReason(""); }}>
                        Keep Booking
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">📧 Customer will be notified by email.</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    confirmed: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    completed: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    cancelled: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    pending: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded font-medium ${styles[status] || styles.pending}`}>
      {status}
    </span>
  );
}

/* ───── MEMBERS ───── */
function AdminMembers() {
  const members = useQuery(api.profile.listMembersWithAchievements);
  const addAchievement = useMutation(api.profile.addAchievement);
  const removeAchievement = useMutation(api.profile.removeAchievement);
  const tournaments = useQuery(api.tournaments.listAll);
  const [expandedUserId, setExpandedUserId] = useState<string | null>(null);
  const [awardingUserId, setAwardingUserId] = useState<string | null>(null);
  const [awardForm, setAwardForm] = useState({
    tournamentTitle: "",
    tournamentDate: "",
    placement: "1",
    prizeWon: "",
    notes: "",
    tournamentId: "",
  });

  const handleAward = async (userId: Id<"users">) => {
    if (!awardForm.tournamentTitle || !awardForm.tournamentDate) return;
    await addAchievement({
      userId,
      tournamentTitle: awardForm.tournamentTitle,
      tournamentDate: awardForm.tournamentDate,
      placement: Number(awardForm.placement),
      prizeWon: awardForm.prizeWon || undefined,
      notes: awardForm.notes || undefined,
      tournamentId: awardForm.tournamentId ? (awardForm.tournamentId as Id<"tournaments">) : undefined,
    });
    setAwardForm({ tournamentTitle: "", tournamentDate: "", placement: "1", prizeWon: "", notes: "", tournamentId: "" });
    setAwardingUserId(null);
  };

  const placementIcons: Record<number, string> = { 1: "🥇", 2: "🥈", 3: "🥉" };

  return (
    <div className="space-y-4">
      <h2 className="font-semibold text-lg">All Members ({members?.length ?? 0})</h2>

      {members?.length === 0 && (
        <Card><CardContent className="py-8 text-center text-muted-foreground">No members yet.</CardContent></Card>
      )}

      {members?.map((m) => {
        const isExpanded = expandedUserId === m.userId;
        const isAwarding = awardingUserId === m.userId;

        return (
          <Card key={m.userId} className={m.status === "expired" ? "opacity-60" : ""}>
            <CardContent className="py-4">
              <div className="flex items-center justify-between flex-wrap gap-3 cursor-pointer" onClick={() => setExpandedUserId(isExpanded ? null : m.userId)}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Crown className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">
                      {m.name} <span className="text-xs text-muted-foreground ml-1">{m.memberId}</span>
                      {m.achievementCount > 0 && (
                        <span className="ml-2 text-xs bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 px-1.5 py-0.5 rounded">
                          🏆 {m.achievementCount}
                        </span>
                      )}
                    </p>
                    <p className="text-sm text-muted-foreground">{m.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={m.status} />
                  {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                </div>
              </div>

              {isExpanded && (
                <div className="mt-4 pt-4 border-t space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                    <div>
                      <span className="text-xs text-muted-foreground block">Plan</span>
                      <span className="font-medium">{m.plan === "with_shirt" ? "Premium ($50)" : "Standard ($40)"}</span>
                    </div>
                    <div>
                      <span className="text-xs text-muted-foreground block">Member Since</span>
                      <span className="font-medium">{m.memberSince}</span>
                    </div>
                    <div>
                      <span className="text-xs text-muted-foreground block">Status</span>
                      <span className="font-medium capitalize">{m.status}</span>
                    </div>
                    <div>
                      <span className="text-xs text-muted-foreground block">Achievements</span>
                      <span className="font-medium">{m.achievementCount} trophies</span>
                    </div>
                  </div>

                  {/* Achievements list */}
                  {m.achievements.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold flex items-center gap-1"><Trophy className="w-4 h-4 text-amber-400" /> Tournament Achievements</h4>
                      {m.achievements.map((a) => (
                        <div key={a._id} className="flex items-center justify-between bg-muted/50 rounded-lg p-3 text-sm">
                          <div className="flex items-center gap-3">
                            <span className="text-xl">{placementIcons[a.placement] || "🏅"}</span>
                            <div>
                              <p className="font-medium">{a.tournamentTitle}</p>
                              <p className="text-xs text-muted-foreground">📅 {a.tournamentDate} {a.prizeWon && `· 🏆 ${a.prizeWon}`}</p>
                              {a.notes && <p className="text-xs text-muted-foreground/80 italic mt-0.5">{a.notes}</p>}
                            </div>
                          </div>
                          <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={() => removeAchievement({ id: a._id })}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Award achievement form */}
                  {isAwarding ? (
                    <div className="border border-primary/30 rounded-lg p-4 space-y-3 bg-primary/5">
                      <h4 className="text-sm font-semibold flex items-center gap-1"><Trophy className="w-4 h-4 text-primary" /> Award Tournament Achievement</h4>

                      {/* Quick-select from existing tournaments */}
                      {tournaments && tournaments.length > 0 && (
                        <div>
                          <label className="text-xs text-muted-foreground block mb-1">Select Tournament (optional)</label>
                          <select
                            value={awardForm.tournamentId}
                            onChange={(e) => {
                              const tid = e.target.value;
                              const t = tournaments.find((x) => x._id === tid);
                              setAwardForm({
                                ...awardForm,
                                tournamentId: tid,
                                tournamentTitle: t?.title || awardForm.tournamentTitle,
                                tournamentDate: t?.date || awardForm.tournamentDate,
                                prizeWon: t?.prizePool || awardForm.prizeWon,
                              });
                            }}
                            className="w-full h-9 rounded border border-border px-2 text-sm bg-background"
                          >
                            <option value="">— Or type manually below —</option>
                            {tournaments.map((t) => (
                              <option key={t._id} value={t._id}>{t.title} ({t.date})</option>
                            ))}
                          </select>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs text-muted-foreground block mb-1">Tournament Name *</label>
                          <input value={awardForm.tournamentTitle} onChange={(e) => setAwardForm({ ...awardForm, tournamentTitle: e.target.value })}
                            className="w-full h-9 rounded border border-border px-2 text-sm bg-background" placeholder="Weekly 8-Ball Championship" />
                        </div>
                        <div>
                          <label className="text-xs text-muted-foreground block mb-1">Date *</label>
                          <input type="date" value={awardForm.tournamentDate} onChange={(e) => setAwardForm({ ...awardForm, tournamentDate: e.target.value })}
                            className="w-full h-9 rounded border border-border px-2 text-sm bg-background" />
                        </div>
                        <div>
                          <label className="text-xs text-muted-foreground block mb-1">Placement</label>
                          <select value={awardForm.placement} onChange={(e) => setAwardForm({ ...awardForm, placement: e.target.value })}
                            className="w-full h-9 rounded border border-border px-2 text-sm bg-background">
                            <option value="1">🥇 Champion (1st)</option>
                            <option value="2">🥈 Runner-up (2nd)</option>
                            <option value="3">🥉 3rd Place</option>
                            <option value="4">4th Place</option>
                            <option value="5">Top 5</option>
                            <option value="8">Top 8</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-xs text-muted-foreground block mb-1">Prize Won</label>
                          <input value={awardForm.prizeWon} onChange={(e) => setAwardForm({ ...awardForm, prizeWon: e.target.value })}
                            className="w-full h-9 rounded border border-border px-2 text-sm bg-background" placeholder="$100 + trophy" />
                        </div>
                      </div>
                      <div>
                        <label className="text-xs text-muted-foreground block mb-1">Notes (optional)</label>
                        <input value={awardForm.notes} onChange={(e) => setAwardForm({ ...awardForm, notes: e.target.value })}
                          className="w-full h-9 rounded border border-border px-2 text-sm bg-background" placeholder="Undefeated run, 5-0 record" />
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleAward(m.userId as Id<"users">)} disabled={!awardForm.tournamentTitle || !awardForm.tournamentDate}>
                          <Trophy className="w-4 h-4 mr-1" /> Award Achievement
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => { setAwardingUserId(null); setAwardForm({ tournamentTitle: "", tournamentDate: "", placement: "1", prizeWon: "", notes: "", tournamentId: "" }); }}>Cancel</Button>
                      </div>
                    </div>
                  ) : (
                    <Button size="sm" variant="outline" onClick={() => setAwardingUserId(m.userId)} className="gap-1">
                      <Trophy className="w-4 h-4" /> Award Achievement
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

/* ───── TOURNAMENTS ───── */
function AdminTournaments() {
  const tournaments = useQuery(api.tournaments.listAll);
  const createTournament = useMutation(api.tournaments.create);
  const removeTournament = useMutation(api.tournaments.remove);
  const updateStatus = useMutation(api.tournaments.updateStatus);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    date: "",
    format: "single_elimination" as "single_elimination" | "double_elimination" | "round_robin",
    entryFee: "",
    prizePool: "",
    maxPlayers: "16",
  });

  const handleCreate = async () => {
    if (!form.title || !form.date || !form.maxPlayers) return;
    await createTournament({
      title: form.title,
      description: form.description || undefined,
      date: form.date,
      format: form.format,
      entryFee: form.entryFee ? Number(form.entryFee) : undefined,
      prizePool: form.prizePool || undefined,
      maxPlayers: Number(form.maxPlayers),
    });
    setForm({ title: "", description: "", date: "", format: "single_elimination", entryFee: "", prizePool: "", maxPlayers: "16" });
    setShowForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="font-semibold text-lg">Manage Tournaments ({tournaments?.length ?? 0})</h2>
        <Button size="sm" onClick={() => setShowForm(!showForm)}>
          <Plus className="w-4 h-4 mr-1" /> New Tournament
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardContent className="pt-4 pb-4 space-y-3">
            <input placeholder="Tournament title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm" />
            <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[60px]" />
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm" style={{ colorScheme: "auto" }} />
              <select value={form.format} onChange={(e) => setForm({ ...form, format: e.target.value as any })} className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm">
                <option value="single_elimination">Single Elimination</option>
                <option value="double_elimination">Double Elimination</option>
                <option value="round_robin">Round Robin</option>
              </select>
              <input placeholder="Max players *" type="number" value={form.maxPlayers} onChange={(e) => setForm({ ...form, maxPlayers: e.target.value })} className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Entry fee ($)" value={form.entryFee} onChange={(e) => setForm({ ...form, entryFee: e.target.value })} className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm" />
              <input placeholder="Prize pool (e.g. $200 + trophy)" value={form.prizePool} onChange={(e) => setForm({ ...form, prizePool: e.target.value })} className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm" />
            </div>
            <Button onClick={handleCreate} size="sm">Create Tournament</Button>
          </CardContent>
        </Card>
      )}

      {tournaments?.length === 0 && (
        <Card><CardContent className="py-8 text-center text-muted-foreground">No tournaments yet.</CardContent></Card>
      )}

      {tournaments?.map((t) => (
        <Card key={t._id}>
          <CardContent className="py-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <p className="font-medium">{t.title}</p>
                <p className="text-sm text-muted-foreground">
                  {t.date} · {t.format.replace(/_/g, " ")} · Max {t.maxPlayers} players
                  {t.entryFee ? ` · $${t.entryFee} entry` : ""}
                  {t.prizePool ? ` · Prize: ${t.prizePool}` : ""}
                </p>
                {t.description && <p className="text-xs text-muted-foreground mt-1">{t.description}</p>}
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={t.status} />
                <select
                  value={t.status}
                  onChange={(e) => updateStatus({ id: t._id, status: e.target.value as any })}
                  className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                >
                  <option value="registration">Registration</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
                <Button variant="ghost" size="icon" onClick={() => removeTournament({ id: t._id })}>
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

/* ───── EVENTS ───── */
function AdminEvents() {
  const events = useQuery(api.events.listAll);
  const createEvent = useMutation(api.events.create);
  const removeEvent = useMutation(api.events.remove);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", date: "", time: "", type: "event" as const, entryFee: "" });

  const handleCreate = async () => {
    if (!form.title || !form.date || !form.time) return;
    await createEvent({
      title: form.title,
      description: form.description,
      date: form.date,
      time: form.time,
      type: form.type as any,
      entryFee: form.entryFee ? Number(form.entryFee) : undefined,
    });
    setForm({ title: "", description: "", date: "", time: "", type: "event", entryFee: "" });
    setShowForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="font-semibold">Manage Events</h2>
        <Button size="sm" onClick={() => setShowForm(!showForm)}>
          <Plus className="w-4 h-4 mr-1" /> New Event
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardContent className="pt-4 pb-4 space-y-3">
            <input placeholder="Event title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm" />
            <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[60px]" />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm" style={{ colorScheme: "auto" }} />
              <input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm" />
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as any })} className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm">
                <option value="event">Event</option>
                <option value="tournament">Tournament</option>
                <option value="promotion">Promotion</option>
                <option value="special">Special</option>
              </select>
              <input placeholder="Entry fee ($)" value={form.entryFee} onChange={(e) => setForm({ ...form, entryFee: e.target.value })} className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm" />
            </div>
            <Button onClick={handleCreate} size="sm">Create Event</Button>
          </CardContent>
        </Card>
      )}

      {events?.map((evt) => (
        <Card key={evt._id}>
          <CardContent className="py-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">{evt.title}</p>
                <p className="text-xs text-muted-foreground">{evt.date} · {evt.time} · {evt.type}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => removeEvent({ id: evt._id })}>
                <Trash2 className="w-4 h-4 text-destructive" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

/* ───── GALLERY ───── */
function AdminGallery() {
  const photos = useQuery(api.gallery.listAll);
  const addPhoto = useMutation(api.gallery.add);
  const removePhoto = useMutation(api.gallery.remove);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", imageUrl: "", category: "venue" as const });

  const handleAdd = async () => {
    if (!form.title || !form.imageUrl) return;
    await addPhoto({
      title: form.title,
      description: form.description || undefined,
      imageUrl: form.imageUrl,
      category: form.category as any,
    });
    setForm({ title: "", description: "", imageUrl: "", category: "venue" });
    setShowForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="font-semibold">Manage Gallery</h2>
        <Button size="sm" onClick={() => setShowForm(!showForm)}>
          <Plus className="w-4 h-4 mr-1" /> Add Photo
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardContent className="pt-4 pb-4 space-y-3">
            <input placeholder="Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm" />
            <input placeholder="Image URL *" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm" />
            <input placeholder="Description (optional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm" />
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as any })} className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm">
              <option value="venue">Venue</option>
              <option value="events">Events</option>
              <option value="tournaments">Tournaments</option>
              <option value="members">Members</option>
              <option value="food_drinks">Food & Drinks</option>
            </select>
            <Button onClick={handleAdd} size="sm">Add Photo</Button>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {photos?.map((photo) => (
          <div key={photo._id} className="relative group rounded-lg overflow-hidden border aspect-square">
            <img src={photo.imageUrl} alt={photo.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Button variant="destructive" size="icon" onClick={() => removePhoto({ id: photo._id })}>
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
            <p className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-xs p-1.5 truncate">{photo.title}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
