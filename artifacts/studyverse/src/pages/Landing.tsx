import { Link } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";
import {
  Zap, Trophy, Brain, BookOpen, BarChart3, Users, Star, ChevronRight,
  Shield, Clock, Target, Flame, Award, MessageSquare, CheckCircle
} from "lucide-react";

const features = [
  { icon: Brain, title: "AI-Powered Quizzes", desc: "Adaptive quizzes that learn your weak spots and target them intelligently.", color: "text-purple-400" },
  { icon: Trophy, title: "Gamified Learning", desc: "Earn XP, coins, badges and climb the global leaderboard as you study.", color: "text-yellow-400" },
  { icon: Flame, title: "Daily Streaks", desc: "Build study habits with daily challenges, rewards, and streak bonuses.", color: "text-orange-400" },
  { icon: BarChart3, title: "Smart Analytics", desc: "Track progress with beautiful charts, heatmaps, and subject breakdowns.", color: "text-blue-400" },
  { icon: BookOpen, title: "Flashcard Studio", desc: "Create AI-enhanced flashcards with spaced repetition for retention.", color: "text-green-400" },
  { icon: Users, title: "Battle Mode", desc: "Challenge friends and strangers in live 1v1 or multiplayer quiz battles.", color: "text-pink-400" },
];

const categories = [
  { name: "NCERT", icon: "📚", count: "200+", color: "from-purple-500/20 to-purple-600/10 border-purple-500/20" },
  { name: "GK & Current Affairs", icon: "🌍", count: "150+", color: "from-blue-500/20 to-blue-600/10 border-blue-500/20" },
  { name: "IQ & Reasoning", icon: "🧠", count: "80+", color: "from-pink-500/20 to-pink-600/10 border-pink-500/20" },
  { name: "Coding", icon: "💻", count: "120+", color: "from-cyan-500/20 to-cyan-600/10 border-cyan-500/20" },
  { name: "Science", icon: "🔬", count: "100+", color: "from-green-500/20 to-green-600/10 border-green-500/20" },
  { name: "Mathematics", icon: "📐", count: "90+", color: "from-orange-500/20 to-orange-600/10 border-orange-500/20" },
];

const testimonials = [
  { name: "Arjun S.", role: "Class 12 Student", text: "StudyVerse made NCERT prep actually fun. I scored 95% in my boards.", avatar: "A", rating: 5 },
  { name: "Priya M.", role: "JEE Aspirant", text: "The daily streaks and XP system keep me motivated every single day.", avatar: "P", rating: 5 },
  { name: "Rahul K.", role: "Software Engineer", text: "The coding quizzes are top notch. Helped me prep for interviews.", avatar: "R", rating: 5 },
];

const pricing = [
  {
    name: "Free",
    price: "0",
    period: "forever",
    features: ["50 quizzes/month", "Basic flashcards", "Leaderboard access", "5 AI quiz generations"],
    cta: "Get Started",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "199",
    period: "/month",
    features: ["Unlimited quizzes", "AI flashcard generator", "Advanced analytics", "Battle mode", "Ad-free", "Priority support"],
    cta: "Start Pro",
    highlighted: true,
  },
  {
    name: "Team",
    price: "499",
    period: "/month",
    features: ["Everything in Pro", "Up to 10 members", "Admin dashboard", "Custom quizzes", "Progress reports", "Dedicated support"],
    cta: "Start Team",
    highlighted: false,
  },
];

const stats = [
  { value: "2M+", label: "Students" },
  { value: "50K+", label: "Quizzes" },
  { value: "4.8", label: "App Rating" },
  { value: "98%", label: "Satisfaction" },
];

const fadeUp = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0 } };

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <Navbar />

      {/* Hero */}
      <section className="relative min-h-[90vh] flex flex-col items-center justify-center text-center px-4 pt-16 pb-24 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px] -translate-y-1/2" />
          <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-accent/15 rounded-full blur-[100px] translate-y-1/3" />
        </div>

        <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.1 } } }} className="relative z-10 max-w-4xl mx-auto">
          <motion.div variants={fadeUp}>
            <Badge className="mb-6 px-4 py-1.5 text-sm bg-primary/15 text-primary border-primary/20 rounded-full">
              <Zap className="w-3.5 h-3.5 mr-1" /> AI-Powered Learning Platform
            </Badge>
          </motion.div>

          <motion.h1 variants={fadeUp} className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight mb-6 leading-tight">
            Learn Smarter.{" "}
            <span className="bg-gradient-to-r from-primary via-purple-400 to-accent bg-clip-text text-transparent">
              Grow Faster.
            </span>
          </motion.h1>

          <motion.p variants={fadeUp} className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            The ultimate gamified study platform — quizzes, flashcards, AI tools, battles, and more. Study feels like gaming. Results feel like achievement.
          </motion.p>

          <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup">
              <Button size="lg" className="text-base px-8 h-12 bg-gradient-to-r from-primary to-accent text-white border-0 rounded-full shadow-[0_0_30px_-5px] shadow-primary/50 hover:shadow-primary/70 transition-shadow">
                Start Learning Free <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button size="lg" variant="outline" className="text-base px-8 h-12 rounded-full border-white/10 hover:bg-white/5">
                View Dashboard
              </Button>
            </Link>
          </motion.div>
        </motion.div>

        {/* Stats strip */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
          className="relative z-10 mt-20 grid grid-cols-2 sm:grid-cols-4 gap-8 max-w-2xl mx-auto">
          {stats.map(s => (
            <div key={s.label} className="text-center">
              <div className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">{s.value}</div>
              <div className="text-sm text-muted-foreground mt-1">{s.label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Features */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <Badge className="mb-4 bg-accent/15 text-accent border-accent/20">Features</Badge>
            <h2 className="text-4xl font-bold mb-4">Everything You Need to Excel</h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">A complete learning ecosystem designed for modern students.</p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div key={f.title} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.07 }}
                className="glass p-6 rounded-2xl hover:border-primary/30 transition-all group cursor-default">
                <div className={`w-11 h-11 rounded-xl bg-current/10 flex items-center justify-center mb-4 ${f.color}`} style={{ background: "rgba(255,255,255,0.04)" }}>
                  <f.icon className={`w-5 h-5 ${f.color}`} />
                </div>
                <h3 className="font-semibold text-base mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-24 px-4 bg-gradient-to-b from-transparent via-primary/5 to-transparent">
        <div className="max-w-6xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <Badge className="mb-4 bg-primary/15 text-primary border-primary/20">Quiz Categories</Badge>
            <h2 className="text-4xl font-bold mb-4">Study What Matters</h2>
            <p className="text-muted-foreground text-lg">Thousands of questions across every subject and exam.</p>
          </motion.div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {categories.map((cat, i) => (
              <motion.div key={cat.name} initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}>
                <Link href="/quiz-hub">
                  <div className={`p-5 rounded-2xl border bg-gradient-to-br ${cat.color} hover:scale-[1.02] transition-transform cursor-pointer`}>
                    <div className="text-3xl mb-3">{cat.icon}</div>
                    <div className="font-semibold">{cat.name}</div>
                    <div className="text-sm text-muted-foreground mt-1">{cat.count} quizzes</div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <Badge className="mb-4 bg-yellow-500/15 text-yellow-400 border-yellow-500/20">Testimonials</Badge>
            <h2 className="text-4xl font-bold">Students Love StudyVerse</h2>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div key={t.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="glass p-6 rounded-2xl">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, j) => <Star key={j} className="w-4 h-4 fill-yellow-400 text-yellow-400" />)}
                </div>
                <p className="text-sm text-muted-foreground mb-5 leading-relaxed">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-sm font-bold">
                    {t.avatar}
                  </div>
                  <div>
                    <div className="text-sm font-semibold">{t.name}</div>
                    <div className="text-xs text-muted-foreground">{t.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <Badge className="mb-4 bg-green-500/15 text-green-400 border-green-500/20">Pricing</Badge>
            <h2 className="text-4xl font-bold mb-4">Start Free. Scale Fast.</h2>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {pricing.map((p, i) => (
              <motion.div key={p.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className={`p-6 rounded-2xl border relative ${p.highlighted ? "border-primary/50 bg-gradient-to-b from-primary/15 to-transparent shadow-[0_0_30px_-5px] shadow-primary/30" : "glass"}`}>
                {p.highlighted && <div className="absolute -top-3 left-1/2 -translate-x-1/2"><Badge className="bg-gradient-to-r from-primary to-accent text-white border-0 px-3">Most Popular</Badge></div>}
                <div className="mb-6">
                  <div className="text-sm font-medium text-muted-foreground mb-2">{p.name}</div>
                  <div className="flex items-end gap-1">
                    <span className="text-sm text-muted-foreground">₹</span>
                    <span className="text-4xl font-bold">{p.price}</span>
                    <span className="text-sm text-muted-foreground mb-1">{p.period}</span>
                  </div>
                </div>
                <ul className="space-y-3 mb-6">
                  {p.features.map(f => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link href="/signup">
                  <Button className={`w-full ${p.highlighted ? "bg-gradient-to-r from-primary to-accent text-white border-0" : ""}`} variant={p.highlighted ? "default" : "outline"}>
                    {p.cta}
                  </Button>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 px-4">
        <div className="max-w-2xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <Badge className="mb-4 bg-blue-500/15 text-blue-400 border-blue-500/20">FAQ</Badge>
            <h2 className="text-3xl font-bold">Common Questions</h2>
          </motion.div>
          {[
            { q: "Is StudyVerse free to use?", a: "Yes! Our free plan gives you access to 50 quizzes per month, basic flashcards, and the leaderboard — no credit card required." },
            { q: "How does the XP and leveling system work?", a: "You earn XP by completing quizzes, maintaining streaks, and claiming daily rewards. Accumulate enough XP to level up and unlock new badges." },
            { q: "Can I create my own quizzes and flashcards?", a: "Absolutely. You can manually create quizzes and flashcards, or use our AI generator to create them automatically from any topic." },
            { q: "Is there a mobile app?", a: "StudyVerse is fully responsive and works perfectly on any device. A dedicated mobile app is coming soon." },
          ].map((faq, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.07 }}
              className="glass rounded-xl p-5 mb-3">
              <div className="font-semibold mb-2">{faq.q}</div>
              <div className="text-sm text-muted-foreground">{faq.a}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4 text-center relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-primary/20 rounded-full blur-[80px]" />
        </div>
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="relative z-10 max-w-xl mx-auto">
          <h2 className="text-4xl font-bold mb-4">Ready to Level Up?</h2>
          <p className="text-muted-foreground mb-8">Join 2 million students already learning smarter on StudyVerse.</p>
          <Link href="/signup">
            <Button size="lg" className="px-10 h-12 bg-gradient-to-r from-primary to-accent text-white border-0 rounded-full shadow-[0_0_30px_-5px] shadow-primary/50">
              Start for Free <Zap className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-4 text-center text-sm text-muted-foreground">
        <div className="flex items-center justify-center gap-2 mb-3">
          <span className="font-bold text-primary">StudyVerse</span>
          <span>— Learn Smarter, Grow Faster</span>
        </div>
        <div className="flex justify-center gap-6 mb-3">
          {["Privacy", "Terms", "Contact", "Blog"].map(l => (
            <span key={l} className="hover:text-foreground cursor-pointer transition-colors">{l}</span>
          ))}
        </div>
        <div>© 2026 StudyVerse. All rights reserved.</div>
      </footer>
    </div>
  );
}
