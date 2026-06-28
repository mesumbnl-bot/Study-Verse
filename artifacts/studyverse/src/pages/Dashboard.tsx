import Navbar from "@/components/Navbar";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  useGetMe, useGetAnalyticsOverview, useListFeaturedQuizzes,
  useListSessions, useGetLeaderboard, useClaimDailyReward
} from "@workspace/api-client-react";
import { Zap, Coins, Flame, Trophy, BookOpen, BarChart3, Star, ChevronRight, Gift, Clock, Target } from "lucide-react";

function StatCard({ icon: Icon, label, value, color }: { icon: any; label: string; value: string | number; color: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl p-5 flex items-center gap-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <div className="text-2xl font-bold">{value}</div>
        <div className="text-xs text-muted-foreground">{label}</div>
      </div>
    </motion.div>
  );
}

export default function Dashboard() {
  const { data: user } = useGetMe();
  const { data: overview } = useGetAnalyticsOverview();
  const { data: featured } = useListFeaturedQuizzes();
  const { data: sessions } = useListSessions({ limit: 3 });
  const { data: leaders } = useGetLeaderboard({ limit: 5 });
  const claimReward = useClaimDailyReward();

  const xpForNextLevel = (user?.level ?? 1) * 500;
  const currentLevelXP = ((user?.level ?? 1) - 1) * 500;
  const xpProgress = user ? ((user.xp - currentLevelXP) / (xpForNextLevel - currentLevelXP)) * 100 : 0;

  const diffColor: Record<string, string> = { easy: "text-green-400 bg-green-400/10", medium: "text-yellow-400 bg-yellow-400/10", hard: "text-red-400 bg-red-400/10" };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">Welcome back, <span className="text-primary">{user?.username ?? "Learner"}</span></h1>
            <p className="text-muted-foreground text-sm mt-1">Ready to level up today?</p>
          </div>
          <Button onClick={() => claimReward.mutate()}
            className="gap-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-0 hover:opacity-90">
            <Gift className="w-4 h-4" /> Daily Reward
          </Button>
        </div>

        {/* Level progress */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl p-5 mb-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold">
                {user?.level ?? 1}
              </div>
              <div>
                <div className="text-sm font-semibold">Level {user?.level ?? 1}</div>
                <div className="text-xs text-muted-foreground">{user?.xp?.toLocaleString() ?? 0} / {xpForNextLevel.toLocaleString()} XP</div>
              </div>
            </div>
            <div className="flex gap-3">
              <span className="flex items-center gap-1 text-sm text-yellow-400 font-medium"><Zap className="w-3.5 h-3.5" />{user?.xp?.toLocaleString()}</span>
              <span className="flex items-center gap-1 text-sm text-amber-400 font-medium">🪙 {user?.coins?.toLocaleString()}</span>
              <span className="flex items-center gap-1 text-sm text-orange-400 font-medium"><Flame className="w-3.5 h-3.5" />{user?.streak}d</span>
            </div>
          </div>
          <Progress value={xpProgress} className="h-2" />
          <div className="text-xs text-muted-foreground mt-1.5">{Math.round(xpForNextLevel - (user?.xp ?? 0))} XP to Level {(user?.level ?? 1) + 1}</div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <StatCard icon={Trophy} label="Rank" value={`#${overview?.rank ?? "—"}`} color="bg-yellow-500/15 text-yellow-400" />
          <StatCard icon={BookOpen} label="Quizzes Taken" value={overview?.totalQuizzesTaken ?? 0} color="bg-primary/15 text-primary" />
          <StatCard icon={Target} label="Accuracy" value={`${overview?.overallAccuracy ?? 0}%`} color="bg-green-500/15 text-green-400" />
          <StatCard icon={Flame} label="Best Streak" value={`${overview?.longestStreak ?? 0}d`} color="bg-orange-500/15 text-orange-400" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Featured Quizzes */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg">Featured Quizzes</h2>
              <Link href="/quiz-hub"><Button variant="ghost" size="sm" className="gap-1 text-xs">View all <ChevronRight className="w-3 h-3" /></Button></Link>
            </div>
            <div className="space-y-3">
              {(featured ?? []).slice(0, 4).map((quiz, i) => (
                <motion.div key={quiz.id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}>
                  <Link href={`/quiz/${quiz.id}`}>
                    <div className="glass rounded-xl p-4 hover:border-primary/30 transition-all cursor-pointer flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/30 to-accent/20 flex items-center justify-center flex-shrink-0">
                        <BookOpen className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm truncate">{quiz.title}</div>
                        <div className="text-xs text-muted-foreground">{quiz.questionCount} questions · {quiz.plays?.toLocaleString()} plays</div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Badge className={`text-xs px-2 py-0.5 ${diffColor[quiz.difficulty] ?? ""}`}>{quiz.difficulty}</Badge>
                        <span className="text-xs text-yellow-400 font-medium flex items-center gap-0.5"><Zap className="w-3 h-3" />{quiz.xpReward}</span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
              {!featured?.length && <div className="glass rounded-xl p-8 text-center text-muted-foreground text-sm">Loading quizzes...</div>}
            </div>

            {/* Recent sessions */}
            {sessions && sessions.length > 0 && (
              <div className="mt-6">
                <h2 className="font-bold text-lg mb-4">Recent Activity</h2>
                <div className="space-y-2">
                  {sessions.slice(0, 3).map((s, i) => (
                    <div key={s.id} className="glass rounded-xl p-3 flex items-center gap-3 text-sm">
                      <div className={`w-2 h-2 rounded-full ${s.status === "completed" ? "bg-green-400" : "bg-yellow-400"}`} />
                      <span className="flex-1 truncate font-medium">{s.quizTitle}</span>
                      {s.status === "completed" && (
                        <>
                          <span className="text-muted-foreground">{s.correctAnswers}/{s.totalQuestions}</span>
                          <span className="text-yellow-400 flex items-center gap-0.5"><Zap className="w-3 h-3" />{s.xpEarned}</span>
                        </>
                      )}
                      <span className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="w-3 h-3" />{new Date(s.startedAt).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Leaderboard sidebar */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg">Top Learners</h2>
              <Link href="/leaderboard"><Button variant="ghost" size="sm" className="gap-1 text-xs">Full board <ChevronRight className="w-3 h-3" /></Button></Link>
            </div>
            <div className="glass rounded-2xl p-4 space-y-3">
              {(leaders ?? []).slice(0, 5).map((entry, i) => (
                <motion.div key={entry.userId} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.08 }}
                  className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                    i === 0 ? "bg-yellow-500 text-white" : i === 1 ? "bg-gray-400 text-white" : i === 2 ? "bg-amber-600 text-white" : "bg-secondary text-muted-foreground"
                  }`}>{entry.rank}</div>
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-xs text-white font-bold flex-shrink-0">
                    {entry.username[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{entry.username}</div>
                    <div className="text-xs text-muted-foreground">Lv.{entry.level}</div>
                  </div>
                  <div className="text-xs text-yellow-400 font-medium">{(entry.xp / 1000).toFixed(1)}k</div>
                </motion.div>
              ))}
              {!leaders?.length && <div className="text-center text-muted-foreground text-sm py-4">Loading...</div>}
            </div>

            {/* Quick actions */}
            <div className="mt-6 space-y-2">
              <Link href="/quiz-hub">
                <Button className="w-full justify-start gap-3 bg-primary/10 hover:bg-primary/20 text-primary border-0 rounded-xl h-11">
                  <BookOpen className="w-4 h-4" /> Take a Quiz
                </Button>
              </Link>
              <Link href="/flashcards">
                <Button className="w-full justify-start gap-3 bg-accent/10 hover:bg-accent/20 text-accent border-0 rounded-xl h-11">
                  <Star className="w-4 h-4" /> Study Flashcards
                </Button>
              </Link>
              <Link href="/analytics">
                <Button className="w-full justify-start gap-3 bg-green-500/10 hover:bg-green-500/20 text-green-400 border-0 rounded-xl h-11">
                  <BarChart3 className="w-4 h-4" /> View Progress
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
