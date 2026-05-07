import { useConvexAuth, useQuery } from "convex/react";
import {
  Award,
  Calendar,
  Clock,
  Crown,
  DollarSign,
  Hash,
  Loader2,
  LogIn,
  Medal,
  Shirt,
  Star,
  Swords,
  Target,
  Trophy,
  User,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { api } from "../../convex/_generated/api";

const placementLabels: Record<number, { label: string; icon: string; color: string }> = {
  1: { label: "Champion", icon: "🥇", color: "text-yellow-400" },
  2: { label: "Runner-up", icon: "🥈", color: "text-gray-400" },
  3: { label: "3rd Place", icon: "🥉", color: "text-amber-600" },
};

export default function ProfilePage() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const profile = useQuery(api.profile.myProfile, isAuthenticated ? {} : "skip");

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-[60vh]">
        <section className="relative py-16 md:py-24 text-center overflow-hidden hero-pattern">
          <div className="container max-w-xl mx-auto space-y-6 relative z-10 animate-fade-up">
            <div className="w-20 h-20 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center mx-auto">
              <User className="w-10 h-10 text-primary" />
            </div>
            <h1 className="text-3xl md:text-5xl font-black tracking-tight">
              Your <span className="text-gradient">Profile</span>
            </h1>
            <p className="text-muted-foreground">Sign in to view your profile, stats, and achievements.</p>
            <Button asChild className="bg-primary hover:bg-primary/90 glow-green rounded-xl h-12 px-8">
              <Link to="/login?redirect=/profile"><LogIn className="w-4 h-4 mr-2" /> Sign In</Link>
            </Button>
          </div>
        </section>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const { user, membership, stats, achievements } = profile;

  return (
    <div className="min-h-[80vh]">
      {/* Hero Header */}
      <section className="relative py-12 md:py-20 overflow-hidden hero-pattern">
        <div className="absolute top-1/3 left-1/4 w-60 h-60 bg-primary/15 rounded-full blur-[100px] animate-glow-pulse" />
        <div className="absolute bottom-1/4 right-1/3 w-40 h-40 bg-amber-500/10 rounded-full blur-[80px] animate-glow-pulse" style={{ animationDelay: "2s" }} />

        <div className="container max-w-3xl mx-auto relative z-10">
          <div className="glass-card rounded-2xl p-8 text-center space-y-4 animate-fade-up">
            {/* Avatar */}
            <div className="relative inline-block">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary/30 to-amber-500/20 border-2 border-primary/40 flex items-center justify-center mx-auto glow-green">
                {user.image ? (
                  <img src={user.image} alt={user.name} className="w-full h-full rounded-full object-cover" />
                ) : (
                  <span className="text-3xl font-black text-primary">{user.name.charAt(0).toUpperCase()}</span>
                )}
              </div>
              {membership?.status === "active" && (
                <div className="absolute -bottom-1 -right-1 bg-primary text-primary-foreground w-7 h-7 rounded-full flex items-center justify-center border-2 border-background">
                  <Crown className="w-3.5 h-3.5" />
                </div>
              )}
            </div>

            <div>
              <h1 className="text-2xl md:text-3xl font-black">{user.name}</h1>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>

            {/* Membership badge */}
            {membership ? (
              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${
                membership.status === "active"
                  ? "bg-primary/15 border border-primary/30 text-primary"
                  : "bg-red-500/15 border border-red-500/30 text-red-400"
              }`}>
                <Crown className="w-4 h-4" />
                <span className="font-mono font-bold">{membership.memberId}</span>
                <span className="text-xs opacity-70">•</span>
                <span className="text-xs">{membership.status === "active" ? `${membership.daysLeft}d left` : "Expired"}</span>
              </div>
            ) : (
              <Button asChild size="sm" className="bg-primary hover:bg-primary/90 rounded-full">
                <Link to="/membership"><Crown className="w-4 h-4 mr-1" /> Become a Member</Link>
              </Button>
            )}

            {/* Trophy count */}
            {achievements.length > 0 && (
              <div className="flex items-center justify-center gap-1">
                {achievements.slice(0, 5).map((a, i) => (
                  <span key={i} className="text-lg">{placementLabels[a.placement]?.icon || "🏅"}</span>
                ))}
                {achievements.length > 5 && (
                  <span className="text-xs text-muted-foreground ml-1">+{achievements.length - 5}</span>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="py-10">
        <div className="container max-w-3xl mx-auto space-y-6">

          {/* Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 animate-fade-up">
            {[
              { icon: Target, label: "Games Played", value: stats.completedBookings, color: "text-primary" },
              { icon: Clock, label: "Hours Played", value: stats.totalHoursPlayed, color: "text-blue-400" },
              { icon: DollarSign, label: "Total Spent", value: `$${stats.totalSpent}`, color: "text-green-400" },
              { icon: Hash, label: "Fav Table", value: stats.favouriteTable ? `#${stats.favouriteTable}` : "—", color: "text-amber-400" },
            ].map((stat) => (
              <div key={stat.label} className="glass-card rounded-xl p-4 text-center card-hover">
                <stat.icon className={`w-5 h-5 mx-auto mb-2 ${stat.color}`} />
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-[10px] text-muted-foreground mt-1">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Tournament Stats */}
          {(stats.tournamentsPlayed > 0 || achievements.length > 0) && (
            <div className="grid grid-cols-3 gap-3 animate-fade-up delay-200">
              {[
                { icon: Swords, label: "Tournaments", value: stats.tournamentsPlayed, color: "text-purple-400" },
                { icon: Trophy, label: "Match Wins", value: stats.tournamentWins, color: "text-yellow-400" },
                { icon: Medal, label: "Trophies", value: achievements.length, color: "text-amber-500" },
              ].map((stat) => (
                <div key={stat.label} className="glass-card rounded-xl p-4 text-center card-hover">
                  <stat.icon className={`w-5 h-5 mx-auto mb-2 ${stat.color}`} />
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
          )}

          {/* Membership Details */}
          {membership && (
            <div className="glass-card rounded-2xl p-6 animate-fade-up delay-200">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <Crown className="w-5 h-5 text-primary" /> Membership Details
              </h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="space-y-1">
                  <p className="text-muted-foreground text-xs">Member ID</p>
                  <p className="font-mono font-bold text-gradient-gold">{membership.memberId}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground text-xs">Plan</p>
                  <p className="font-medium flex items-center gap-1">
                    {membership.plan === "with_shirt" ? <><Shirt className="w-4 h-4 text-primary" /> Premium</> : "Standard"}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground text-xs">Member Since</p>
                  <p className="font-medium flex items-center gap-1"><Calendar className="w-4 h-4 text-muted-foreground" /> {membership.startDate}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground text-xs">Expires</p>
                  <p className="font-medium flex items-center gap-1"><Calendar className="w-4 h-4 text-muted-foreground" /> {membership.expiryDate}</p>
                </div>
                {membership.shirtName && (
                  <div className="space-y-1">
                    <p className="text-muted-foreground text-xs">Shirt Name</p>
                    <p className="font-medium">{membership.shirtName}</p>
                  </div>
                )}
                {membership.shirtSize && (
                  <div className="space-y-1">
                    <p className="text-muted-foreground text-xs">Shirt Size</p>
                    <p className="font-medium">{membership.shirtSize}</p>
                  </div>
                )}
              </div>

              {/* Membership progress bar */}
              {membership.status === "active" && (
                <div className="mt-5">
                  <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                    <span>Membership Progress</span>
                    <span>{membership.daysLeft} days remaining</span>
                  </div>
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-green-400 rounded-full transition-all"
                      style={{ width: `${Math.max(2, Math.min(100, ((365 - membership.daysLeft) / 365) * 100))}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="mt-4 flex gap-2">
                <Button asChild size="sm" variant="outline" className="border-primary/30 hover:bg-primary/10 rounded-lg">
                  <Link to="/membership">Manage Membership</Link>
                </Button>
              </div>
            </div>
          )}

          {/* Tournament Achievements / Trophy Portfolio */}
          <div className="glass-card rounded-2xl p-6 animate-fade-up delay-300">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-400" /> Trophy Portfolio
            </h3>

            {achievements.length === 0 ? (
              <div className="text-center py-8">
                <Trophy className="w-10 h-10 mx-auto mb-3 text-muted-foreground/20" />
                <p className="text-muted-foreground text-sm">No tournament achievements yet</p>
                <p className="text-xs text-muted-foreground/60 mt-1">Win tournaments to earn trophies here!</p>
                <Button asChild size="sm" variant="outline" className="mt-4 border-primary/30 hover:bg-primary/10 rounded-lg">
                  <Link to="/tournaments"><Swords className="w-4 h-4 mr-1" /> View Tournaments</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {achievements.map((a) => {
                  const p = placementLabels[a.placement];
                  return (
                    <div
                      key={a._id}
                      className={`border rounded-xl p-4 transition-all hover:scale-[1.01] ${
                        a.placement === 1
                          ? "border-yellow-500/30 bg-gradient-to-r from-yellow-500/10 via-transparent to-yellow-500/5"
                          : a.placement === 2
                            ? "border-gray-400/20 bg-white/3"
                            : a.placement === 3
                              ? "border-amber-600/20 bg-amber-500/5"
                              : "border-border/30 bg-white/2"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="text-3xl flex-shrink-0">
                          {p?.icon || "🏅"}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-bold truncate">{a.tournamentTitle}</h4>
                            <span className={`text-xs font-bold ${p?.color || "text-muted-foreground"}`}>
                              {p?.label || `#${a.placement}`}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">📅 {a.tournamentDate}</p>
                          {a.prizeWon && (
                            <p className="text-xs text-gradient-gold font-medium mt-1">🏆 Prize: {a.prizeWon}</p>
                          )}
                          {a.notes && (
                            <p className="text-xs text-muted-foreground/80 mt-1 italic">{a.notes}</p>
                          )}
                        </div>
                        <div className="flex-shrink-0">
                          {a.placement === 1 && (
                            <div className="flex gap-0.5">
                              {[...Array(3)].map((_, i) => (
                                <Star key={i} className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="flex gap-3 flex-wrap animate-fade-up delay-300">
            <Button asChild className="bg-primary hover:bg-primary/90 glow-green rounded-xl h-11">
              <Link to="/">Book a Table</Link>
            </Button>
            <Button asChild variant="outline" className="border-primary/30 hover:bg-primary/10 rounded-xl h-11">
              <Link to="/tournaments">Tournaments</Link>
            </Button>
            <Button asChild variant="outline" className="border-primary/30 hover:bg-primary/10 rounded-xl h-11">
              <Link to="/dashboard">My Bookings</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
