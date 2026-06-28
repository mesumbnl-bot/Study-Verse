import Navbar from "@/components/Navbar";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useGetMe, useUpdateMe, useListSessions, useListBadges, getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Zap, Flame, Trophy, Target, BookOpen, Medal, Star, Edit2, Check, X } from "lucide-react";

export default function Profile() {
  const queryClient = useQueryClient();
  const { data: user } = useGetMe();
  const { data: sessions } = useListSessions({ limit: 5 });
  const { data: badges } = useListBadges();
  const updateMe = useUpdateMe();

  const [editing, setEditing] = useState(false);
  const [username, setUsername] = useState("");

  const earnedBadges = badges?.filter(b => b.isEarned) ?? [];
  const xpForNextLevel = (user?.level ?? 1) * 500;
  const currentLevelXP = ((user?.level ?? 1) - 1) * 500;
  const xpProgress = user ? ((user.xp - currentLevelXP) / (xpForNextLevel - currentLevelXP)) * 100 : 0;

  const handleEdit = () => { setUsername(user?.username ?? ""); setEditing(true); };
  const handleSave = async () => {
    await updateMe.mutateAsync({ data: { username } });
    queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
    setEditing(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Profile</h1>

        {/* Profile card */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl p-6 mb-6">
          <div className="flex items-start gap-6">
            {/* Avatar */}
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
              {user?.username?.[0]?.toUpperCase() ?? "?"}
            </div>

            <div className="flex-1 min-w-0">
              {editing ? (
                <div className="flex items-center gap-2 mb-1">
                  <Input value={username} onChange={e => setUsername(e.target.value)}
                    className="h-8 text-lg font-bold bg-white/5 border-white/20 w-48" autoFocus />
                  <Button size="icon" className="w-8 h-8 bg-green-500 text-white border-0" onClick={handleSave}>
                    <Check className="w-3.5 h-3.5" />
                  </Button>
                  <Button size="icon" variant="ghost" className="w-8 h-8" onClick={() => setEditing(false)}>
                    <X className="w-3.5 h-3.5" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2 mb-1">
                  <h2 className="text-xl font-bold">{user?.username}</h2>
                  <Button size="icon" variant="ghost" className="w-7 h-7" onClick={handleEdit}>
                    <Edit2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              )}
              <div className="text-sm text-muted-foreground mb-3">{user?.email}</div>
              <div className="flex flex-wrap gap-2">
                <Badge className="bg-primary/15 text-primary border-primary/20 gap-1"><Zap className="w-3 h-3" />{user?.xp?.toLocaleString()} XP</Badge>
                <Badge className="bg-yellow-500/15 text-yellow-400 border-yellow-400/20">🪙 {user?.coins?.toLocaleString()} Coins</Badge>
                <Badge className="bg-orange-500/15 text-orange-400 border-orange-400/20 gap-1"><Flame className="w-3 h-3" />{user?.streak} Day Streak</Badge>
                <Badge className="bg-blue-500/15 text-blue-400 border-blue-400/20 gap-1"><Trophy className="w-3 h-3" />Rank #{user?.rank ?? "—"}</Badge>
              </div>
            </div>

            <div className="text-center flex-shrink-0">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/30 to-accent/30 border-2 border-primary flex items-center justify-center">
                <span className="text-2xl font-bold text-primary">{user?.level}</span>
              </div>
              <div className="text-xs text-muted-foreground mt-1">Level</div>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex justify-between text-xs text-muted-foreground mb-1">
              <span>Level {user?.level}</span>
              <span>{user?.xp?.toLocaleString()} / {xpForNextLevel.toLocaleString()} XP</span>
            </div>
            <Progress value={xpProgress} className="h-2" />
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            { icon: BookOpen, label: "Quizzes", value: user?.totalQuizzesTaken ?? 0, color: "text-primary bg-primary/10" },
            { icon: Target, label: "Accuracy", value: `${user?.accuracyRate ?? 0}%`, color: "text-green-400 bg-green-400/10" },
            { icon: Medal, label: "Badges", value: earnedBadges.length, color: "text-yellow-400 bg-yellow-400/10" },
            { icon: Star, label: "Level", value: `Lv.${user?.level ?? 1}`, color: "text-blue-400 bg-blue-400/10" },
          ].map(({ icon: Icon, label, value, color }) => (
            <motion.div key={label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              className="glass rounded-xl p-4 text-center">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center mx-auto mb-2 ${color}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="font-bold text-lg">{value}</div>
              <div className="text-xs text-muted-foreground">{label}</div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent sessions */}
          {sessions && sessions.length > 0 && (
            <div className="glass rounded-2xl p-5">
              <h3 className="font-bold mb-4">Recent Quiz Sessions</h3>
              <div className="space-y-3">
                {sessions.map(s => (
                  <div key={s.id} className="flex items-center gap-3 text-sm">
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${s.status === "completed" ? "bg-green-400" : "bg-yellow-400"}`} />
                    <span className="flex-1 truncate">{s.quizTitle}</span>
                    {s.status === "completed" && (
                      <>
                        <span className="text-muted-foreground">{s.correctAnswers}/{s.totalQuestions}</span>
                        <span className="text-yellow-400 flex items-center gap-0.5 text-xs"><Zap className="w-3 h-3" />{s.xpEarned}</span>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Badges */}
          {earnedBadges.length > 0 && (
            <div className="glass rounded-2xl p-5">
              <h3 className="font-bold mb-4">Earned Badges ({earnedBadges.length})</h3>
              <div className="flex flex-wrap gap-2">
                {earnedBadges.slice(0, 12).map(b => (
                  <div key={b.id} title={b.name}
                    className="w-10 h-10 rounded-lg bg-primary/15 border border-primary/20 flex items-center justify-center">
                    <Trophy className="w-4 h-4 text-primary" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
