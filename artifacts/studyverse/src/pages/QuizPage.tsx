import Navbar from "@/components/Navbar";
import { motion, AnimatePresence } from "framer-motion";
import { useRoute, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useGetQuiz, useStartSession, useSubmitSession, getGetQuizQueryKey } from "@workspace/api-client-react";
import { useState, useEffect, useCallback } from "react";
import { Clock, Zap, CheckCircle, XCircle, Trophy, ChevronRight, ArrowLeft } from "lucide-react";
import { Link } from "wouter";

type Phase = "intro" | "quiz" | "results";

export default function QuizPage() {
  const [, params] = useRoute("/quiz/:id");
  const id = parseInt(params?.id ?? "0");
  const [, setLocation] = useLocation();

  const { data: quiz, isLoading } = useGetQuiz(id, { query: { enabled: !!id, queryKey: getGetQuizQueryKey(id) } });
  const startSession = useStartSession();
  const submitSession = useSubmitSession();

  const [phase, setPhase] = useState<Phase>("intro");
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [result, setResult] = useState<any>(null);

  const questions = quiz?.questions ?? [];
  const current = questions[currentQ];

  useEffect(() => {
    if (phase !== "quiz" || !current) return;
    setTimeLeft(current.timeLimit ?? 30);
    const timer = setInterval(() => setTimeLeft(t => {
      if (t <= 1) { clearInterval(timer); if (selected === null) handleAnswer(-1); return 0; }
      return t - 1;
    }), 1000);
    return () => clearInterval(timer);
  }, [currentQ, phase]);

  const handleStart = async () => {
    const s = await startSession.mutateAsync({ data: { quizId: id } });
    setSessionId(s.id);
    setStartTime(Date.now());
    setPhase("quiz");
  };

  const handleAnswer = useCallback((optionIndex: number) => {
    if (showFeedback) return;
    setSelected(optionIndex);
    setShowFeedback(true);
    const newAnswers = [...answers, optionIndex];
    setAnswers(newAnswers);

    setTimeout(async () => {
      if (currentQ + 1 < questions.length) {
        setCurrentQ(q => q + 1);
        setSelected(null);
        setShowFeedback(false);
      } else {
        const timeTaken = Math.round((Date.now() - startTime) / 1000);
        if (sessionId) {
          const r = await submitSession.mutateAsync({ id: sessionId, data: { answers: newAnswers, timeTaken } });
          setResult(r);
        }
        setPhase("results");
      }
    }, 1200);
  }, [showFeedback, currentQ, questions.length, answers, sessionId, startTime]);

  if (isLoading) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <Navbar />
      <div className="text-muted-foreground">Loading quiz...</div>
    </div>
  );

  if (!quiz) return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex items-center justify-center h-[80vh] text-muted-foreground">Quiz not found</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {/* Intro */}
          {phase === "intro" && (
            <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              className="glass rounded-2xl p-8 text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto mb-6">
                <Trophy className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold mb-2">{quiz.title}</h1>
              <p className="text-muted-foreground mb-6">{quiz.description ?? "Test your knowledge!"}</p>
              <div className="flex justify-center gap-6 mb-8">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">{questions.length}</div>
                  <div className="text-xs text-muted-foreground">Questions</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-400">{quiz.xpReward}</div>
                  <div className="text-xs text-muted-foreground">Max XP</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold capitalize">{quiz.difficulty}</div>
                  <div className="text-xs text-muted-foreground">Difficulty</div>
                </div>
              </div>
              <div className="flex gap-3 justify-center">
                <Link href="/quiz-hub"><Button variant="outline" className="border-white/10">Back</Button></Link>
                <Button onClick={handleStart} className="px-8 bg-gradient-to-r from-primary to-accent text-white border-0">
                  Start Quiz <ChevronRight className="ml-1 w-4 h-4" />
                </Button>
              </div>
            </motion.div>
          )}

          {/* Quiz */}
          {phase === "quiz" && current && (
            <motion.div key={`q-${currentQ}`} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}>
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Question {currentQ + 1} of {questions.length}</span>
                  <span className={`flex items-center gap-1 text-sm font-medium ${timeLeft <= 10 ? "text-red-400" : "text-muted-foreground"}`}>
                    <Clock className="w-3.5 h-3.5" /> {timeLeft}s
                  </span>
                </div>
                <Progress value={((currentQ) / questions.length) * 100} className="h-1.5 mb-1" />
              </div>

              <div className="glass rounded-2xl p-6 mb-5">
                <p className="text-lg font-semibold leading-relaxed">{current.text}</p>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {(current.options ?? []).map((option, i) => {
                  const isCorrect = current.correctIndex === i;
                  const isSelected = selected === i;
                  let cls = "glass rounded-xl p-4 text-left cursor-pointer hover:border-primary/40 transition-all";
                  if (showFeedback) {
                    if (isCorrect) cls += " border-green-500/60 bg-green-500/10";
                    else if (isSelected && !isCorrect) cls += " border-red-500/60 bg-red-500/10";
                    else cls += " opacity-50";
                  } else if (isSelected) {
                    cls += " border-primary/60 bg-primary/10";
                  }
                  return (
                    <motion.button key={i} whileHover={{ scale: showFeedback ? 1 : 1.01 }} whileTap={{ scale: 0.99 }}
                      className={cls} onClick={() => handleAnswer(i)} disabled={showFeedback}>
                      <div className="flex items-center gap-3">
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                          showFeedback && isCorrect ? "bg-green-500 text-white" :
                          showFeedback && isSelected && !isCorrect ? "bg-red-500 text-white" :
                          "bg-secondary text-muted-foreground"
                        }`}>{String.fromCharCode(65 + i)}</div>
                        <span className="text-sm">{option}</span>
                        {showFeedback && isCorrect && <CheckCircle className="w-4 h-4 text-green-400 ml-auto" />}
                        {showFeedback && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-red-400 ml-auto" />}
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {showFeedback && current.explanation && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  className="mt-4 glass rounded-xl p-4 border-primary/20 text-sm text-muted-foreground">
                  <span className="text-primary font-medium">Explanation: </span>{current.explanation}
                </motion.div>
              )}
            </motion.div>
          )}

          {/* Results */}
          {phase === "results" && (
            <motion.div key="results" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              className="glass rounded-2xl p-8 text-center">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.2 }}
                className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto mb-6">
                <Trophy className="w-10 h-10 text-white" />
              </motion.div>
              <h2 className="text-2xl font-bold mb-1">Quiz Complete!</h2>
              <p className="text-muted-foreground mb-8">Here's how you did</p>

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="glass rounded-xl p-4">
                  <div className="text-3xl font-bold text-primary">{result?.accuracy ?? Math.round((answers.filter((a, i) => a === questions[i]?.correctIndex).length / questions.length) * 100)}%</div>
                  <div className="text-xs text-muted-foreground mt-1">Accuracy</div>
                </div>
                <div className="glass rounded-xl p-4">
                  <div className="text-3xl font-bold text-yellow-400 flex items-center justify-center gap-1">
                    <Zap className="w-6 h-6" />{result?.xpEarned ?? 0}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">XP Earned</div>
                </div>
                <div className="glass rounded-xl p-4">
                  <div className="text-3xl font-bold text-green-400">{result?.correctAnswers ?? 0}/{result?.totalQuestions ?? questions.length}</div>
                  <div className="text-xs text-muted-foreground mt-1">Correct</div>
                </div>
                <div className="glass rounded-xl p-4">
                  <div className="text-3xl font-bold">🪙 {result?.coinsEarned ?? 0}</div>
                  <div className="text-xs text-muted-foreground mt-1">Coins</div>
                </div>
              </div>

              <div className="flex gap-3 justify-center">
                <Link href="/quiz-hub">
                  <Button variant="outline" className="border-white/10">More Quizzes</Button>
                </Link>
                <Button onClick={() => { setPhase("intro"); setCurrentQ(0); setAnswers([]); setSelected(null); setShowFeedback(false); setResult(null); }}
                  className="bg-gradient-to-r from-primary to-accent text-white border-0">
                  Try Again
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
