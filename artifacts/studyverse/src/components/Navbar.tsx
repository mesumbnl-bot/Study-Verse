import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme-provider";
import { Moon, Sun, BookOpen, LayoutDashboard, Layers, Trophy, BarChart3, FileText, Medal, User, Zap } from "lucide-react";
import { useGetMe } from "@workspace/api-client-react";
import { useState } from "react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/quiz-hub", label: "Quizzes", icon: BookOpen },
  { href: "/flashcards", label: "Flashcards", icon: Layers },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/notes", label: "Notes", icon: FileText },
  { href: "/badges", label: "Badges", icon: Medal },
];

export default function Navbar() {
  const { theme, setTheme } = useTheme();
  const [location] = useLocation();
  const { data: user } = useGetMe();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isApp = location !== "/" && location !== "/login" && location !== "/signup";

  return (
    <header className="glass sticky top-0 z-50 border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/">
          <span className="flex items-center gap-2 font-bold text-lg cursor-pointer">
            <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </span>
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">StudyVerse</span>
          </span>
        </Link>

        {isApp && (
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href}>
                <button className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  location.startsWith(href)
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                }`}>
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              </Link>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-2">
          {user && isApp && (
            <div className="hidden sm:flex items-center gap-2 text-sm">
              <span className="flex items-center gap-1 px-2 py-1 rounded-full bg-yellow-500/15 text-yellow-400 font-medium">
                <Zap className="w-3 h-3" /> {user.xp.toLocaleString()} XP
              </span>
              <span className="text-muted-foreground">Lv.{user.level}</span>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="w-8 h-8"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>
          {isApp ? (
            <Link href="/profile">
              <Button variant="ghost" size="icon" className="w-8 h-8">
                <User className="w-4 h-4" />
              </Button>
            </Link>
          ) : (
            <div className="flex gap-2">
              <Link href="/login">
                <Button variant="ghost" size="sm">Login</Button>
              </Link>
              <Link href="/signup">
                <Button size="sm" className="bg-gradient-to-r from-primary to-accent text-white border-0">Start Free</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
