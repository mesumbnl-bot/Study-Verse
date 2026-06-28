import { Link } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { Zap, User, Mail, Lock, Chrome } from "lucide-react";

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-primary/15 rounded-full blur-[100px] -translate-y-1/3 -translate-x-1/3" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-accent/10 rounded-full blur-[80px] translate-y-1/3 translate-x-1/3" />
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 w-full max-w-md">
        <div className="glass rounded-2xl p-8">
          <div className="text-center mb-8">
            <Link href="/">
              <div className="inline-flex items-center gap-2 mb-6 cursor-pointer">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                  <Zap className="w-4 h-4 text-white" />
                </div>
                <span className="font-bold text-lg bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">StudyVerse</span>
              </div>
            </Link>
            <h1 className="text-2xl font-bold mb-1">Create your account</h1>
            <p className="text-muted-foreground text-sm">Join 2M+ students learning smarter</p>
          </div>

          <Button variant="outline" className="w-full mb-6 h-11 border-white/10 hover:bg-white/5 gap-2">
            <Chrome className="w-4 h-4" /> Sign up with Google
          </Button>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10" /></div>
            <div className="relative flex justify-center text-xs text-muted-foreground"><span className="bg-card px-3">or with email</span></div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-sm">Username</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input value={name} onChange={e => setName(e.target.value)} placeholder="yourname" className="pl-9 h-11 bg-white/5 border-white/10" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="you@email.com" className="pl-9 h-11 bg-white/5 border-white/10" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input value={password} onChange={e => setPassword(e.target.value)} type="password" placeholder="••••••••" className="pl-9 h-11 bg-white/5 border-white/10" />
              </div>
            </div>

            <Link href="/dashboard">
              <Button className="w-full h-11 bg-gradient-to-r from-primary to-accent text-white border-0 mt-2">
                Create Account
              </Button>
            </Link>
          </div>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Already have an account?{" "}
            <Link href="/login"><span className="text-primary hover:underline cursor-pointer">Sign in</span></Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
