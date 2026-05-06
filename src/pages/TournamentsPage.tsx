import { useMutation, useQuery } from "convex/react";
import { Crown, Swords, Trophy, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

const statusColors = {
  registration: "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400",
  in_progress: "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400",
  completed: "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400",
};

const formatLabels = {
  single_elimination: "Single Elimination",
  double_elimination: "Double Elimination",
  round_robin: "Round Robin",
};

export default function TournamentsPage() {
  const tournaments = useQuery(api.tournaments.listActive);
  const seed = useMutation(api.tournaments.seed);
  const [selectedId, setSelectedId] = useState<Id<"tournaments"> | null>(null);

  useEffect(() => { seed().catch(() => {}); }, [seed]);

  return (
    <div className="min-h-[80vh]">
      <section className="py-12 md:py-16 text-center">
        <div className="container max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-medium">
            <Trophy className="w-4 h-4" /> Tournaments
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Tournament Brackets</h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Compete, climb the leaderboard, and win prizes. Register for upcoming tournaments or view past results.
          </p>
        </div>
      </section>

      <section className="pb-16">
        <div className="container max-w-4xl mx-auto space-y-6">
          {tournaments === undefined ? (
            <p className="text-center text-muted-foreground">Loading...</p>
          ) : tournaments.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <Trophy className="w-10 h-10 mx-auto mb-3 opacity-40" />
                <p className="text-lg font-medium">No tournaments right now</p>
                <p className="text-sm">Check back soon — we host weekly and monthly tournaments!</p>
              </CardContent>
            </Card>
          ) : (
            tournaments.map((t) => (
              <div key={t._id}>
                <Card className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedId(selectedId === t._id ? null : t._id)}>
                  <CardContent className="p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-lg font-bold">{t.title}</h3>
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusColors[t.status]}`}>
                            {t.status === "registration" ? "🟢 Open" : t.status === "in_progress" ? "🔵 Live" : "✅ Completed"}
                          </span>
                        </div>
                        {t.description && <p className="text-sm text-muted-foreground">{t.description}</p>}
                        <div className="flex flex-wrap gap-4 text-xs text-muted-foreground pt-1">
                          <span>📅 {t.date}</span>
                          <span>🎮 {formatLabels[t.format]}</span>
                          <span>👥 Max {t.maxPlayers} players</span>
                          {t.entryFee !== undefined && <span>💵 ${t.entryFee} entry</span>}
                          {t.prizePool && <span>🏆 {t.prizePool}</span>}
                        </div>
                      </div>
                      <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); setSelectedId(selectedId === t._id ? null : t._id); }}>
                        {selectedId === t._id ? "Hide Details" : "View Bracket"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
                {selectedId === t._id && <TournamentDetail id={t._id} />}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

function TournamentDetail({ id }: { id: Id<"tournaments"> }) {
  const detail = useQuery(api.tournaments.getDetail, { id });
  const register = useMutation(api.tournaments.registerPlayer);
  const [playerName, setPlayerName] = useState("");
  const [registering, setRegistering] = useState(false);
  const [regError, setRegError] = useState("");

  if (!detail) return <p className="text-center text-muted-foreground py-4">Loading...</p>;

  const handleRegister = async () => {
    if (!playerName.trim()) return;
    setRegistering(true); setRegError("");
    try {
      await register({ tournamentId: id, playerName: playerName.trim() });
      setPlayerName("");
    } catch (e: any) { setRegError(e.message); }
    finally { setRegistering(false); }
  };

  // Group matches by round
  const rounds: Record<number, typeof detail.matches> = {};
  for (const m of detail.matches) {
    if (!rounds[m.round]) rounds[m.round] = [];
    rounds[m.round].push(m);
  }

  const participantName = (pid: Id<"tournamentParticipants"> | undefined) => {
    if (!pid) return "TBD";
    const p = detail.participants.find((pp) => pp._id === pid);
    return p?.playerName ?? "TBD";
  };

  return (
    <div className="mt-2 space-y-4">
      {/* Registration */}
      {detail.status === "registration" && (
        <Card>
          <CardContent className="p-4 space-y-3">
            <h4 className="font-semibold flex items-center gap-2"><Users className="w-4 h-4" /> Register to Play</h4>
            <div className="flex gap-2">
              <input
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Your name"
                className="flex h-9 flex-1 rounded-md border border-input bg-background px-3 py-1 text-sm"
              />
              <Button size="sm" onClick={handleRegister} disabled={registering || !playerName.trim()}>Register</Button>
            </div>
            {regError && <p className="text-xs text-destructive">{regError}</p>}
            <p className="text-xs text-muted-foreground">{detail.participants.length} / {detail.maxPlayers} slots filled</p>
          </CardContent>
        </Card>
      )}

      {/* Leaderboard */}
      <Card>
        <CardContent className="p-4">
          <h4 className="font-semibold mb-3 flex items-center gap-2"><Crown className="w-4 h-4 text-yellow-500" /> Leaderboard</h4>
          <div className="space-y-1">
            {detail.leaderboard.map((p, i) => (
              <div key={p._id} className={`flex items-center justify-between py-1.5 px-3 rounded-md text-sm ${i === 0 ? "bg-yellow-50 dark:bg-yellow-900/20" : i < 3 ? "bg-muted/30" : ""}`}>
                <div className="flex items-center gap-2">
                  <span className="w-6 text-center font-bold text-muted-foreground">{i + 1}</span>
                  {i === 0 && <Trophy className="w-4 h-4 text-yellow-500" />}
                  <span className="font-medium">{p.playerName}</span>
                  {p.isEliminated && <span className="text-xs text-red-500 ml-1">(eliminated)</span>}
                </div>
                <span className="text-xs text-muted-foreground">{p.wins}W – {p.losses}L</span>
              </div>
            ))}
            {detail.leaderboard.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-2">No players registered yet</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Bracket / Matches */}
      {Object.keys(rounds).length > 0 && (
        <Card>
          <CardContent className="p-4">
            <h4 className="font-semibold mb-3 flex items-center gap-2"><Swords className="w-4 h-4" /> Bracket</h4>
            <div className="space-y-4">
              {Object.entries(rounds).sort(([a], [b]) => Number(a) - Number(b)).map(([round, matches]) => (
                <div key={round}>
                  <p className="text-xs font-medium text-muted-foreground mb-2">Round {round}</p>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {matches.sort((a, b) => a.matchNumber - b.matchNumber).map((m) => (
                      <div key={m._id} className={`border rounded-lg p-3 ${m.status === "completed" ? "bg-muted/30" : ""}`}>
                        <div className="flex items-center justify-between text-sm">
                          <span className={m.winnerId === m.player1Id ? "font-bold text-green-600 dark:text-green-400" : ""}>
                            {participantName(m.player1Id)}
                          </span>
                          <span className="text-xs text-muted-foreground">{m.player1Score ?? "-"}</span>
                        </div>
                        <div className="text-xs text-center text-muted-foreground my-0.5">vs</div>
                        <div className="flex items-center justify-between text-sm">
                          <span className={m.winnerId === m.player2Id ? "font-bold text-green-600 dark:text-green-400" : ""}>
                            {participantName(m.player2Id)}
                          </span>
                          <span className="text-xs text-muted-foreground">{m.player2Score ?? "-"}</span>
                        </div>
                        {m.status === "pending" && (
                          <p className="text-[10px] text-muted-foreground text-center mt-1">⏳ Upcoming</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
