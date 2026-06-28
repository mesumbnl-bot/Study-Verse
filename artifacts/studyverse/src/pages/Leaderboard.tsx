import Navbar from "@/components/Navbar";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useGetLeaderboard, useGetMe, getGetLeaderboardQueryKey } from "@workspace/api-client-react";
import { useState } from "react";
import { Trophy, Flame, Zap, Crown } from "lucide-react";

type Period = "daily" | "weekly" | "all-time";

export default function Leaderboard() {
  const [period, setPeriod] = useState<Period>("weekly");
  const { data: leaders, isLoading } = useGetLeaderboard({ period, limit: 50 }, { query: { queryKey: getGetLeaderboardQueryKey({ period, limit: 50 }) } });
  const { data: me } = useGetMe();

  const podiumColors = ["from-yellow-500 to-amber-600", "from-gray-400 to-gray-500", "from-amber-600 to-amber-700"];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold mb-2">Global Leaderboard</h1>
          <p className="text-muted-foreground">Compete with students worldwide</p>
          <div className="flex justify-center gap-2 mt-5">
            {(["daily", "weekly", "all-time"] as Period[]).map(p => (
              <Button key={p} size="sm" onClick={() => setPeriod(p)}
                variant={period === p ? "default" : "outline"}
                className={`capitalize rounded-full border-white/10 ${period === p ? "bg-primary text-white" : "hover:bg-white/5"}`}>
                {p}
              </Button>
            ))}
          </div>
        </div>

        {/* Podium top 3 */}
        {leaders && leaders.length >= 3 && (
          <div className="flex items-end justify-center gap-4 mb-10">
            {[1, 0, 2].map(idx => {
              const entry = leaders[idx];
              const heights = [" h-28", "h-36", "h-24"];
              const sizes = ["w-14 h-14 text-base", "w-16 h-16 text-lg", "w-12 h-12 text-sm"];
              const podiumIdx = [1, 0, 2];
              const pi = podiumIdx[idx];
              return (
                <motion.div key={entry.userId} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}
                  className="flex flex-col items-center gap-2">
                  <div className={`${sizes[idx]} rounded-full bg-gradient-to-br ${podiumColors[pi]} flex items-center justify-center text-white font-bold shadow-lg`}>
                    {entry.username[0]}
                  </div>
                  <div className="text-center">
                    <div className="text-sm font-semibold">{entry.username}</div>
                    <div className="text-xs text-muted-foreground flex items-center gap-0.5 justify-center">
                      <Zap className="w-2.5 h-2.5 text-yellow-400" />{(entry.xp / 1000).toFixed(1)}k
                    </div>
                  </div>
                  <div className={`${heights[idx]} w-16 rounded-t-xl bg-gradient-to-b ${podiumColors[pi]} opacity-80 flex items-start justify-center pt-2`}>
                    {pi === 0 && <Crown className="w-5 h-5 text-white" />}
                    {pi !== 0 && <span className="text-white font-bold text-sm">{pi + 1}</span>}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Full list */}
        <div className="space-y-2">
          {isLoading
            ? Array.from({ length: 10 }).map((_, i) => <div key={i} className="glass rounded-xl h-16 animate-pulse" />)
            : (leaders ?? []).map((entry, i) => {
                const isMe = entry.username === me?.username;
                return (
                  <motion.div key={entry.userId} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
                    className={`glass rounded-xl p-4 flex items-center gap-4 ${isMe ? "border-primary/40 bg-primary/5" : ""}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                      i === 0 ? "bg-yellow-500 text-white" :
                      i === 1 ? "bg-gray-400 text-white" :
                      i === 2 ? "bg-amber-600 text-white" : "bg-secondary text-muted-foreground"
                    }`}>
                      {entry.rank <= 3 ? (["🥇", "🥈", "🥉"][entry.rank - 1]) : entry.rank}
                    </div>
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                      {entry.username[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm flex items-center gap-2">
                        {entry.username} {isMe && <span className="text-xs text-primary">(You)</span>}
                      </div>
                      <div className="text-xs text-muted-foreground">Level {entry.level} · {entry.quizzesTaken} quizzes</div>
                    </div>
                    <div className="flex items-center gap-4 text-sm flex-shrink-0">
                      <span className="flex items-center gap-1 text-orange-400">
                        <Flame className="w-3.5 h-3.5" />{entry.streak}
                      </span>
                      <span className="flex items-center gap-1 text-yellow-400 font-semibold">
                        <Zap className="w-3.5 h-3.5" />{entry.xp.toLocaleString()}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
        </div>
      </div>
    </div>
  );
}
