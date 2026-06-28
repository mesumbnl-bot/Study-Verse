import Navbar from "@/components/Navbar";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  useListFlashcards, useCreateFlashcard, useDeleteFlashcard,
  useToggleFlashcardBookmark, getListFlashcardsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, Bookmark, BookmarkCheck, Trash2, RefreshCw, Search, Layers } from "lucide-react";

function FlipCard({ front, back }: { front: string; back: string }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div className="relative h-40 cursor-pointer" style={{ perspective: 1200 }} onClick={() => setFlipped(!flipped)}>
      <motion.div animate={{ rotateY: flipped ? 180 : 0 }} transition={{ duration: 0.5 }}
        style={{ transformStyle: "preserve-3d" }} className="w-full h-full relative">
        <div className="absolute inset-0 backface-hidden flex items-center justify-center p-4 glass rounded-xl text-center" style={{ backfaceVisibility: "hidden" }}>
          <p className="text-sm font-medium">{front}</p>
        </div>
        <div className="absolute inset-0 flex items-center justify-center p-4 glass rounded-xl text-center bg-primary/10 border-primary/30" style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
          <p className="text-sm text-primary">{back}</p>
        </div>
      </motion.div>
      <div className="absolute bottom-2 right-2 text-xs text-muted-foreground flex items-center gap-1">
        <RefreshCw className="w-2.5 h-2.5" /> {flipped ? "Question" : "Answer"}
      </div>
    </div>
  );
}

export default function Flashcards() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("");
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ front: "", back: "", category: "", difficulty: "easy" });

  const { data: cards, isLoading } = useListFlashcards({ ...(bookmarkedOnly ? { bookmarked: true } : {}), ...(filter ? { category: filter } : {}) });
  const createCard = useCreateFlashcard();
  const deleteCard = useDeleteFlashcard();
  const toggleBookmark = useToggleFlashcardBookmark();

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getListFlashcardsQueryKey() });

  const handleCreate = async () => {
    if (!form.front || !form.back || !form.category) return;
    await createCard.mutateAsync({ data: form });
    setForm({ front: "", back: "", category: "", difficulty: "easy" });
    setOpen(false);
    invalidate();
  };

  const categories = [...new Set((cards ?? []).map(c => c.category))];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-1">Flashcards</h1>
            <p className="text-muted-foreground">Click a card to flip it and reveal the answer</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 bg-gradient-to-r from-primary to-accent text-white border-0">
                <Plus className="w-4 h-4" /> New Card
              </Button>
            </DialogTrigger>
            <DialogContent className="glass border-white/10">
              <DialogHeader><DialogTitle>Create Flashcard</DialogTitle></DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="space-y-1.5">
                  <Label className="text-sm">Front (Question)</Label>
                  <Textarea value={form.front} onChange={e => setForm({ ...form, front: e.target.value })}
                    placeholder="Enter the question..." className="bg-white/5 border-white/10 resize-none" rows={3} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm">Back (Answer)</Label>
                  <Textarea value={form.back} onChange={e => setForm({ ...form, back: e.target.value })}
                    placeholder="Enter the answer..." className="bg-white/5 border-white/10 resize-none" rows={3} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-sm">Category</Label>
                    <Input value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                      placeholder="e.g. Science" className="bg-white/5 border-white/10" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-sm">Difficulty</Label>
                    <Select value={form.difficulty} onValueChange={v => setForm({ ...form, difficulty: v })}>
                      <SelectTrigger className="bg-white/5 border-white/10"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="easy">Easy</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="hard">Hard</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button onClick={handleCreate} disabled={createCard.isPending}
                  className="w-full bg-gradient-to-r from-primary to-accent text-white border-0">
                  {createCard.isPending ? "Creating..." : "Create Card"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-6">
          <Button size="sm" variant={!bookmarkedOnly && !filter ? "default" : "outline"}
            className="rounded-full border-white/10"
            onClick={() => { setBookmarkedOnly(false); setFilter(""); }}>All</Button>
          <Button size="sm" variant={bookmarkedOnly ? "default" : "outline"}
            className={`rounded-full border-white/10 gap-1 ${bookmarkedOnly ? "bg-yellow-500 text-white" : ""}`}
            onClick={() => setBookmarkedOnly(!bookmarkedOnly)}>
            <Bookmark className="w-3.5 h-3.5" /> Bookmarked
          </Button>
          {categories.map(cat => (
            <Button key={cat} size="sm" variant={filter === cat ? "default" : "outline"}
              className="rounded-full border-white/10"
              onClick={() => setFilter(filter === cat ? "" : cat)}>{cat}</Button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="glass rounded-xl h-52 animate-pulse" />)}
          </div>
        ) : cards?.length === 0 ? (
          <div className="text-center py-20">
            <Layers className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <div className="font-medium">No flashcards yet</div>
            <p className="text-sm text-muted-foreground mt-1">Create your first flashcard to get started</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(cards ?? []).map((card, i) => (
              <motion.div key={card.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="space-y-2">
                <FlipCard front={card.front} back={card.back} />
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <Badge className="text-xs bg-secondary text-muted-foreground border-0">{card.category}</Badge>
                    {card.difficulty && <Badge className="text-xs bg-secondary text-muted-foreground border-0 capitalize">{card.difficulty}</Badge>}
                  </div>
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" className="w-7 h-7"
                      onClick={() => { toggleBookmark.mutate({ id: card.id }); invalidate(); }}>
                      {card.isBookmarked ? <BookmarkCheck className="w-3.5 h-3.5 text-yellow-400" /> : <Bookmark className="w-3.5 h-3.5 text-muted-foreground" />}
                    </Button>
                    <Button size="icon" variant="ghost" className="w-7 h-7 text-red-400/60 hover:text-red-400"
                      onClick={() => { deleteCard.mutate({ id: card.id }); invalidate(); }}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
