import Navbar from "@/components/Navbar";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { useListBadges } from "@workspace/api-client-react";
import { Lock, Trophy, Star, Award, Zap, Brain, Flame, Clock, BookOpen, FileText, Crown, Code, GraduationCap, Timer, Medal } from "lucide-react";

const iconMap: Record<string, any> = {
  Star, Trophy, Award, Zap, Brain, Flame, Clock, BookOpen, FileText, Crown, Code,
  GraduationCap, Timer, Medal, Lock
};

const rarityColors: Record<string, string> = {
  common: "from-gray-500/20 to-gray-600/10 border-gray-500/30 text-gray-300",
  rare: "from-blue-500/20 to-blue-600/10 border-blue-500/30 text-blue-300",
  epic: "from-purple-500/20 to-purple-600/10 border-purple-500/30 text-purple-300",
  legendary: "from-yellow-500/20 to-amber-600/10 border-yellow-500/30 text-yellow-300",
};

const rarityBadgeColors: Record<string, string> = {
  common: "bg-gray-500/20 text-gray-400 border-gray-400/20",
  rare: "bg-blue-500/20 text-blue-400 border-blue-400/20",
  epic: "bg-purple-500/20 text-purple-400 border-purple-400/20",
  legendary: "bg-yellow-500/20 text-yellow-400 border-yellow-400/20",
};

export default function Badges() {
  const { data: badges, isLoading } = useListBadges();

  const earned = badges?.filter(b => b.isEarned) ?? [];
  const locked = badges?.filter(b => !b.isEarned) ?? [];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-1">Badges</h1>
          <p className="text-muted-foreground">Your achievements and milestones</p>
        </div>

        {/* Summary */}
        <div className="flex gap-4 mb-8">
          <div className="glass rounded-xl px-5 py-3 flex items-center gap-3">
            <Trophy className="w-5 h-5 text-yellow-400" />
            <div>
              <div className="font-bold text-lg">{earned.length}</div>
              <div className="text-xs text-muted-foreground">Earned</div>
            </div>
          </div>
          <div className="glass rounded-xl px-5 py-3 flex items-center gap-3">
            <Lock className="w-5 h-5 text-muted-foreground" />
            <div>
              <div className="font-bold text-lg">{locked.length}</div>
              <div className="text-xs text-muted-foreground">Locked</div>
            </div>
          </div>
          {badges && (
            <div className="glass rounded-xl px-5 py-3 flex items-center gap-3">
              <Star className="w-5 h-5 text-primary" />
              <div>
                <div className="font-bold text-lg">{Math.round((earned.length / badges.length) * 100)}%</div>
                <div className="text-xs text-muted-foreground">Completion</div>
              </div>
            </div>
          )}
        </div>

        {earned.length > 0 && (
          <>
            <h2 className="font-bold text-lg mb-4">Earned Badges</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 mb-8">
              {earned.map((badge, i) => {
                const Icon = iconMap[badge.icon] ?? Award;
                return (
                  <motion.div key={badge.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}
                    className={`p-4 rounded-2xl border bg-gradient-to-br ${rarityColors[badge.rarity] ?? rarityColors.common} text-center`}>
                    <div className="w-12 h-12 rounded-full bg-current/10 flex items-center justify-center mx-auto mb-3">
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="font-semibold text-xs leading-tight mb-1">{badge.name}</div>
                    <Badge className={`text-xs px-1.5 py-0.5 capitalize ${rarityBadgeColors[badge.rarity]}`}>{badge.rarity}</Badge>
                    {badge.earnedAt && (
                      <div className="text-xs text-muted-foreground mt-2">{new Date(badge.earnedAt).toLocaleDateString()}</div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </>
        )}

        <h2 className="font-bold text-lg mb-4">Locked Badges</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {isLoading
            ? Array.from({ length: 12 }).map((_, i) => <div key={i} className="glass rounded-2xl h-32 animate-pulse" />)
            : locked.map((badge, i) => {
                const Icon = iconMap[badge.icon] ?? Award;
                return (
                  <motion.div key={badge.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                    className="glass p-4 rounded-2xl text-center opacity-50 hover:opacity-70 transition-opacity">
                    <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center mx-auto mb-3 relative">
                      <Icon className="w-5 h-5 text-muted-foreground" />
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-secondary flex items-center justify-center">
                        <Lock className="w-2.5 h-2.5 text-muted-foreground" />
                      </div>
                    </div>
                    <div className="font-semibold text-xs leading-tight mb-1">{badge.name}</div>
                    <Badge className={`text-xs px-1.5 py-0.5 capitalize ${rarityBadgeColors[badge.rarity]}`}>{badge.rarity}</Badge>
                    <div className="text-xs text-muted-foreground mt-2 leading-tight">{badge.requirement}</div>
                  </motion.div>
                );
              })}
        </div>
      </div>
    </div>
  );
}
