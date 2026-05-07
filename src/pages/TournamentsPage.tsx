import { useMutation, useQuery } from "convex/react";
import { Crown, History, Swords, Trophy, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

const statusColors = {
  registration: "bg-green-500/15 border border-green-500/20 text-green-400",
  in_progress: "bg-blue-500/15 border border-blue-500/20 text-blue-400",
  completed: "bg-muted text-muted-foreground",
};

const formatLabels = {
  single_elimination: "Single Elimination",
  double_elimination: "Double Elimination",
  round_robin: "Round Robin",
};

export default function TournamentsPage() {
  const tournaments = useQuery(api.tournaments.listActive);
  const pastTournaments = useQuery(api.tournaments.listPast);
  const seed = useMutation(api.tournaments.seed);
  const [selectedId, setSelectedId] = useState<Id<"tournaments"> | null>(null);
  const [tab, setTab] = useState<"upcoming" | "history">("upcoming");

  useEffect(() => { seed().catch(() => {}); }, [seed]);

  const activeList = tab === "upcoming" ? tournaments : pastTournaments;

  return (
    <div className="min-h-[80vh]">
      {/* Hero */}
      <section className="relative py-16 md:py-24 text-center overflow-hidden hero-pattern">
        <div className="absolute top-1/4 right-1/4 w-60 h-60 bg-amber-500/10 rounded-full blur-[100px] animate-glow-pulse" />
        <div className="container max-w-3xl mx-auto space-y-5 relative z-10">
          <div className="animate-fade-up inline-flex items-center gap-2 bg-primary/15 border border-primary/30 text-primary px-5 py-2 rounded-full text-sm font-medium">
            <Trophy className="w-4 h-4" /> Tournaments
          </div>
          <h1 className="animate-fade-up delay-200 text-4xl md:text-6xl font-black tracking-tight">
            Tournament <span className="text-gradient">Brackets</span>
          </h1>
          <p className="animate-fade-up delay-300 text-lg text-muted-foreground max-w-xl mx-auto">
            Compete, climb the leaderboard, and win prizes. Register for upcoming tournaments or browse past results.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="container max-w-4xl mx-auto space-y-6">
          {/* Tabs */}
          <div className="flex justify-center gap-3">
            <button
              onClick={() => { setTab("upcoming"); setSelectedId(null); }}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium transition-all ${
                tab === "upcoming"
                  ? "bg-primary text-primary-foreground glow-green"
                  : "glass text-muted-foreground hover:text-foreground hover:bg-white/10"
              }`}
            >
              <Trophy className="w-4 h-4" /> Upcoming & Live
              {tournaments && tournaments.length > 0 && (
                <span className="bg-white/20 text-[10px] font-bold px-1.5 py-0.5 rounded-full">{tournaments.length}</span>
              )}
            </button>
            <button
              onClick={() => { setTab("history"); setSelectedId(null); }}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium transition-all ${
                tab === "history"
                  ? "bg-primary text-primary-foreground glow-green"
                  : "glass text-muted-foreground hover:text-foreground hover:bg-white/10"
              }`}
            >
              <History className="w-4 h-4" /> Past Tournaments
              {pastTournaments && pastTournaments.length > 0 && (
                <span className="bg-white/20 text-[10px] font-bold px-1.5 py-0.5 rounded-full">{pastTournaments.length}</span>
              )}
            </button>
          </div>

          {/* Tournament list */}
          {activeList === undefined ? (
            <p className="text-center text-muted-foreground">Loading...</p>
          ) : activeList.length === 0 ? (
            <div className="glass-card rounded-2xl py-16 text-center">
              {tab === "upcoming" ? (
                <>
                  <Trophy className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
                  <p className="text-xl font-semibold">No upcoming tournaments</p>
                  <p className="text-sm text-muted-foreground mt-2">Check back soon — we host weekly and monthly tournaments!</p>
                </>
              ) : (
                <>
                  <History className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
                  <p className="text-xl font-semibold">No past tournaments yet</p>
                  <p className="text-sm text-muted-foreground mt-2">Tournament history will appear here once events conclude.</p>
                </>
              )}
            </div>
          ) : (
            activeList.map((t, i) => (
              <div key={t._id}>
                <div
                  className={`animate-fade-up glass-card rounded-2xl p-6 card-hover cursor-pointer ${
                    tab === "history" ? "border-l-4 border-l-amber-500/40" : ""
                  }`}
                  style={{ animationDelay: `${i * 80}ms` }}
                  onClick={() => setSelectedId(selectedId === t._id ? null : t._id)}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3 flex-wrap">
                        <h3 className="text-lg font-bold">{t.title}</h3>
                        <span className={`text-xs font-medium px-3 py-1 rounded-full ${statusColors[t.status]}`}>
                          {t.status === "registration" ? "🟢 Open" : t.status === "in_progress" ? "🔵 Live" : "✅ Completed"}
                        </span>
                      </div>
                      {t.description && <p className="text-sm text-muted-foreground">{t.description}</p>}
                      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground pt-1">
                        <span>📅 {t.date}</span>
                        <span>🎮 {formatLabels[t.format]}</span>
                        <span>👥 Max {t.maxPlayers}</span>
                        {t.entryFee !== undefined && <span>💵 ${t.entryFee}</span>}
                        {t.prizePool && <span className="text-gradient-gold font-medium">🏆 {t.prizePool}</span>}
                      </div>
                    </div>
                    <Button variant="outline" size="sm" className="border-primary/30 hover:bg-primary/10 rounded-lg flex-shrink-0" onClick={(e) => { e.stopPropagation(); setSelectedId(selectedId === t._id ? null : t._id); }}>
                      {selectedId === t._id ? "Hide" : tab === "history" ? "View Results" : "View Bracket"}
                    </Button>
                  </div>
                </div>
                {selectedId === t._id && <TournamentDetail id={t._id} isHistory={tab === "history"} />}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

function TournamentDetail({ id, isHistory }: { id: Id<"tournaments">; isHistory?: boolean }) {
  const detail = useQuery(api.tournaments.getDetail, { id });
  const register = useMutation(api.tournaments.registerPlayer);
  const [playerName, setPlayerName] = useState("");
  const [registering, setRegistering] = useState(false);
  const [regError, setRegError] = useState("");

  if (!detail) return <p className="text-center text-muted-foreground py-4">Loading...</p>;

  const handleRegister = async () => {
    if (!playerName.trim()) return;
    setRegistering(true); setRegError("");
    try { await register({ tournamentId: id, playerName: playerName.trim() }); setPlayerName(""); }
    catch (e: any) { setRegError(e.message); }
    finally { setRegistering(false); }
  };

  const rounds: Record<number, typeof detail.matches> = {};
  for (const m of detail.matches) {
    if (!rounds[m.round]) rounds[m.round] = [];
    rounds[m.round].push(m);
  }

  const participantName = (pid: Id<"tournamentParticipants"> | undefined) => {
    if (!pid) return "TBD";
    return detail.participants.find((pp) => pp._id === pid)?.playerName ?? "TBD";
  };

  // Find the winner (first in leaderboard for completed tournaments)
  const winner = isHistory && detail.leaderboard.length > 0 ? detail.leaderboard[0] : null;

  return (
    <div className="mt-3 space-y-4 animate-fade-up">
      {/* Winner banner for past tournaments */}
      {isHistory && winner && (
        <div className="glass-card rounded-xl p-5 border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-yellow-500/5 to-amber-500/10 text-center space-y-2">
          <div className="text-4xl">🏆</div>
          <p className="text-xs text-amber-400/80 uppercase font-bold tracking-widest">Champion</p>
          <p className="text-2xl font-black text-gradient-gold">{winner.playerName}</p>
          <p className="text-xs text-muted-foreground">{winner.wins} wins · {winner.losses} losses</p>
        </div>
      )}

      {/* Registration (only for open tournaments) */}
      {detail.status === "registration" && !isHistory && (
        <div className="glass-card rounded-xl p-5 space-y-3">
          <h4 className="font-semibold flex items-center gap-2"><Users className="w-4 h-4 text-primary" /> Register to Play</h4>
          <div className="flex gap-2">
            <input
              value={playerName} onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Your name"
              className="flex h-10 flex-1 rounded-xl border border-border/50 bg-background/50 px-3 py-1 text-sm hover:border-primary/50 transition-colors focus:border-primary focus:ring-1 focus:ring-primary/50"
            />
            <Button size="sm" onClick={handleRegister} disabled={registering || !playerName.trim()} className="bg-primary hover:bg-primary/90 rounded-lg">Register</Button>
          </div>
          {regError && <p className="text-xs text-destructive">{regError}</p>}
          <p className="text-xs text-muted-foreground">{detail.participants.length} / {detail.maxPlayers} slots filled</p>
        </div>
      )}

      {/* Leaderboard / Final Standings */}
      <div className="glass-card rounded-xl p-5">
        <h4 className="font-semibold mb-4 flex items-center gap-2">
          <Crown className="w-4 h-4 text-yellow-400" /> {isHistory ? "Final Standings" : "Leaderboard"}
        </h4>
        <div className="space-y-1">
          {detail.leaderboard.map((p, i) => (
            <div key={p._id} className={`flex items-center justify-between py-2.5 px-3 rounded-lg text-sm transition-colors ${
              i === 0 ? "bg-yellow-500/10 border border-yellow-500/20" : i < 3 ? "bg-white/3" : ""
            }`}>
              <div className="flex items-center gap-3">
                <span className={`w-7 text-center font-bold ${
                  i === 0 ? "text-yellow-400" : i === 1 ? "text-gray-400" : i === 2 ? "text-amber-600" : "text-muted-foreground"
                }`}>
                  {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`}
                </span>
                <span className="font-medium">{p.playerName}</span>
                {p.isEliminated && !isHistory && <span className="text-xs text-red-400 ml-1">(eliminated)</span>}
              </div>
              <span className="text-xs text-muted-foreground">{p.wins}W – {p.losses}L</span>
            </div>
          ))}
          {detail.leaderboard.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-3">No players registered yet</p>
          )}
        </div>
      </div>

      {/* Tournament stats for history */}
      {isHistory && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { icon: "👥", label: "Players", value: detail.participants.length },
            { icon: "⚔️", label: "Matches", value: detail.matches.length },
            { icon: "🎮", label: "Format", value: formatLabels[detail.format] || detail.format },
            { icon: "🏆", label: "Prize", value: detail.prizePool || "N/A" },
          ].map((stat, i) => (
            <div key={i} className="glass rounded-xl p-3 text-center">
              <span className="text-lg">{stat.icon}</span>
              <p className="text-sm font-bold mt-1">{stat.value}</p>
              <p className="text-[10px] text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Bracket */}
      {Object.keys(rounds).length > 0 && (
        <div className="glass-card rounded-xl p-5">
          <h4 className="font-semibold mb-4 flex items-center gap-2"><Swords className="w-4 h-4 text-primary" /> {isHistory ? "Match Results" : "Bracket"}</h4>
          <div className="space-y-5">
            {Object.entries(rounds).sort(([a], [b]) => Number(a) - Number(b)).map(([round, matches]) => (
              <div key={round}>
                <div className="section-divider text-xs font-medium text-muted-foreground mb-3">Round {round}</div>
                <div className="grid sm:grid-cols-2 gap-3">
                  {matches.sort((a, b) => a.matchNumber - b.matchNumber).map((m) => (
                    <div key={m._id} className={`border border-border/30 rounded-xl p-3 ${m.status === "completed" ? "bg-white/3" : ""}`}>
                      <div className="flex items-center justify-between text-sm">
                        <span className={m.winnerId === m.player1Id ? "font-bold text-green-400" : ""}>{participantName(m.player1Id)}</span>
                        <span className="text-xs text-muted-foreground">{m.player1Score ?? "-"}</span>
                      </div>
                      <div className="text-xs text-center text-muted-foreground/50 my-1">vs</div>
                      <div className="flex items-center justify-between text-sm">
                        <span className={m.winnerId === m.player2Id ? "font-bold text-green-400" : ""}>{participantName(m.player2Id)}</span>
                        <span className="text-xs text-muted-foreground">{m.player2Score ?? "-"}</span>
                      </div>
                      {m.status === "pending" && <p className="text-[10px] text-muted-foreground text-center mt-1">⏳ Upcoming</p>}
                      {m.status === "completed" && <p className="text-[10px] text-green-400/60 text-center mt-1">✅ Completed</p>}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}


