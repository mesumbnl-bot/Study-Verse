import Navbar from "@/components/Navbar";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useGetAnalyticsOverview, useGetProgressData, useGetSubjectStats, getGetProgressDataQueryKey } from "@workspace/api-client-react";
import { useState } from "react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Zap, Target, Trophy, Flame, BookOpen, TrendingUp } from "lucide-react";

const COLORS = ["#8b5cf6", "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#06b6d4", "#14b8a6"];

function StatCard({ icon: Icon, label, value, sub, color }: any) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl p-5">
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${color}`}>
          <Icon className="w-4 h-4" />
        </div>
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <div className="text-2xl font-bold">{value}</div>
      {sub && <div className="text-xs text-muted-foreground mt-1">{sub}</div>}
    </motion.div>
  );
}

export default function Analytics() {
  const [period, setPeriod] = useState<"week" | "month">("week");
  const { data: overview } = useGetAnalyticsOverview();
  const { data: progress } = useGetProgressData({ period }, { query: { queryKey: getGetProgressDataQueryKey({ period }) } });
  const { data: subjects } = useGetSubjectStats();

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="glass rounded-lg p-3 text-xs border-white/10">
        <div className="font-semibold mb-1">{label}</div>
        {payload.map((p: any) => (
          <div key={p.name} style={{ color: p.color }}>{p.name}: {p.value}</div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-1">Analytics</h1>
          <p className="text-muted-foreground">Track your learning progress</p>
        </div>

        {/* Overview stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <StatCard icon={Zap} label="Total XP" value={(overview?.totalXP ?? 0).toLocaleString()} color="bg-yellow-500/15 text-yellow-400" />
          <StatCard icon={BookOpen} label="Quizzes" value={overview?.totalQuizzesTaken ?? 0} color="bg-primary/15 text-primary" />
          <StatCard icon={Target} label="Accuracy" value={`${overview?.overallAccuracy ?? 0}%`} color="bg-green-500/15 text-green-400" />
          <StatCard icon={Flame} label="Streak" value={`${overview?.currentStreak ?? 0}d`} sub={`Best: ${overview?.longestStreak ?? 0}d`} color="bg-orange-500/15 text-orange-400" />
          <StatCard icon={Trophy} label="Rank" value={`#${overview?.rank ?? "—"}`} color="bg-blue-500/15 text-blue-400" />
          <StatCard icon={TrendingUp} label="Weekly XP" value={(overview?.weeklyXP ?? 0).toLocaleString()} color="bg-purple-500/15 text-purple-400" />
        </div>

        {/* Progress Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold">XP Progress</h2>
              <div className="flex gap-2">
                {(["week", "month"] as const).map(p => (
                  <Button key={p} size="sm" onClick={() => setPeriod(p)}
                    variant={period === p ? "default" : "outline"}
                    className={`text-xs h-7 rounded-full border-white/10 capitalize ${period === p ? "bg-primary" : ""}`}>
                    {p}
                  </Button>
                ))}
              </div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={progress ?? []}>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickFormatter={d => d.slice(5)} />
                <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="xp" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} name="XP" />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass rounded-2xl p-5">
            <h2 className="font-bold mb-5">Quizzes Per Day</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={progress ?? []}>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickFormatter={d => d.slice(5)} />
                <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="quizzesTaken" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} name="Quizzes" />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* Subject breakdown */}
        {subjects && subjects.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass rounded-2xl p-5">
            <h2 className="font-bold mb-5">Subject Accuracy</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={subjects} dataKey="accuracy" nameKey="subject" cx="50%" cy="50%" outerRadius={90} label={({ subject, accuracy }) => `${subject} ${accuracy}%`}
                    labelLine={false}>
                    {subjects.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v: any) => [`${v}%`, "Accuracy"]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-3">
                {subjects.map((s, i) => (
                  <div key={s.subject}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium">{s.subject}</span>
                      <span className="text-muted-foreground">{s.accuracy}%</span>
                    </div>
                    <div className="h-2 bg-secondary rounded-full overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${s.accuracy}%` }} transition={{ delay: i * 0.05, duration: 0.6 }}
                        className="h-full rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
