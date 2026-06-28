import Navbar from "@/components/Navbar";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useListQuizzes, useListQuizCategories } from "@workspace/api-client-react";
import { useState } from "react";
import { Search, BookOpen, Zap, Star, Users, SlidersHorizontal } from "lucide-react";

const diffColor: Record<string, string> = {
  easy: "text-green-400 bg-green-400/10 border-green-400/20",
  medium: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
  hard: "text-red-400 bg-red-400/10 border-red-400/20"
};

export default function QuizHub() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState("");

  const { data: categories } = useListQuizCategories();
  const { data: quizzes, isLoading } = useListQuizzes({
    ...(search ? { search } : {}),
    ...(selectedCategory ? { category: selectedCategory } : {}),
    ...(selectedDifficulty ? { difficulty: selectedDifficulty } : {}),
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-1">Quiz Hub</h1>
          <p className="text-muted-foreground">Explore thousands of quizzes across every subject</p>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search quizzes..." className="pl-9 bg-white/5 border-white/10 h-10" />
          </div>
          <div className="flex gap-2 flex-wrap">
            {["easy", "medium", "hard"].map(d => (
              <Button key={d} size="sm" variant={selectedDifficulty === d ? "default" : "outline"}
                className={`h-10 capitalize border-white/10 ${selectedDifficulty === d ? "bg-primary text-white" : "hover:bg-white/5"}`}
                onClick={() => setSelectedDifficulty(selectedDifficulty === d ? "" : d)}>
                {d}
              </Button>
            ))}
          </div>
        </div>

        {/* Categories */}
        <div className="flex gap-2 flex-wrap mb-8">
          <Button size="sm" variant={selectedCategory === "" ? "default" : "outline"}
            className={`rounded-full h-8 border-white/10 ${!selectedCategory ? "bg-primary text-white" : "hover:bg-white/5"}`}
            onClick={() => setSelectedCategory("")}>All</Button>
          {(categories ?? []).map(cat => (
            <Button key={cat.name} size="sm" variant={selectedCategory === cat.name ? "default" : "outline"}
              className={`rounded-full h-8 border-white/10 ${selectedCategory === cat.name ? "bg-primary text-white" : "hover:bg-white/5"}`}
              onClick={() => setSelectedCategory(selectedCategory === cat.name ? "" : cat.name)}>
              {cat.name} <span className="ml-1 text-xs opacity-60">{cat.quizCount}</span>
            </Button>
          ))}
        </div>

        {/* Quiz Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="glass rounded-2xl h-44 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {(quizzes ?? []).map((quiz, i) => (
              <motion.div key={quiz.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <Link href={`/quiz/${quiz.id}`}>
                  <div className="glass rounded-2xl p-5 hover:border-primary/30 hover:scale-[1.02] transition-all cursor-pointer h-full flex flex-col">
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/30 to-accent/20 flex items-center justify-center flex-shrink-0">
                        <BookOpen className="w-5 h-5 text-primary" />
                      </div>
                      {quiz.isFeatured && <Badge className="text-xs bg-yellow-500/15 text-yellow-400 border-yellow-400/20">Hot</Badge>}
                    </div>
                    <h3 className="font-semibold text-sm leading-snug mb-1 flex-1">{quiz.title}</h3>
                    <div className="text-xs text-muted-foreground mb-3">{quiz.questionCount} questions</div>
                    <div className="flex items-center justify-between">
                      <Badge className={`text-xs ${diffColor[quiz.difficulty] ?? ""}`}>{quiz.difficulty}</Badge>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-0.5"><Users className="w-3 h-3" />{(quiz.plays / 1000).toFixed(1)}k</span>
                        <span className="flex items-center gap-0.5 text-yellow-400"><Zap className="w-3 h-3" />{quiz.xpReward}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
            {quizzes?.length === 0 && (
              <div className="col-span-full text-center py-20 text-muted-foreground">
                <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <div className="font-medium">No quizzes found</div>
                <div className="text-sm mt-1">Try a different search or category</div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
