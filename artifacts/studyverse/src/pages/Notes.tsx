import Navbar from "@/components/Navbar";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  useListNotes, useCreateNote, useGetNote, useUpdateNote, useDeleteNote,
  getListNotesQueryKey, getGetNoteQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, Search, FileText, Trash2, Clock, Folder } from "lucide-react";

export default function Notes() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [editingContent, setEditingContent] = useState("");
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("");

  const { data: notes } = useListNotes({ ...(search ? { search } : {}) });
  const { data: selectedNote } = useGetNote(selectedId!, {
    query: { enabled: !!selectedId, queryKey: getGetNoteQueryKey(selectedId!) }
  });
  const createNote = useCreateNote();
  const updateNote = useUpdateNote();
  const deleteNote = useDeleteNote();

  const invalidateList = () => queryClient.invalidateQueries({ queryKey: getListNotesQueryKey() });

  const handleSelect = (id: number) => {
    setSelectedId(id);
    setCreating(false);
    const note = notes?.find(n => n.id === id);
    if (note) { setEditingTitle(note.title); setEditingContent(note.content); }
  };

  const handleSave = async () => {
    if (!selectedId) return;
    await updateNote.mutateAsync({ id: selectedId, data: { title: editingTitle, content: editingContent } });
    queryClient.invalidateQueries({ queryKey: getGetNoteQueryKey(selectedId) });
    invalidateList();
  };

  const handleCreate = async () => {
    if (!newTitle.trim()) return;
    const note = await createNote.mutateAsync({ data: { title: newTitle, content: "", folder: "General" } });
    setNewTitle("");
    setCreating(false);
    invalidateList();
    setSelectedId(note.id);
    setEditingTitle(note.title);
    setEditingContent("");
  };

  const handleDelete = async (id: number) => {
    await deleteNote.mutateAsync({ id });
    if (selectedId === id) { setSelectedId(null); setEditingTitle(""); setEditingContent(""); }
    invalidateList();
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Notes</h1>
          <Button onClick={() => { setCreating(true); setSelectedId(null); }}
            className="gap-2 bg-gradient-to-r from-primary to-accent text-white border-0">
            <Plus className="w-4 h-4" /> New Note
          </Button>
        </div>

        <div className="flex gap-6" style={{ height: "calc(100vh - 200px)" }}>
          {/* Sidebar */}
          <div className="w-64 flex-shrink-0 flex flex-col gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search notes..." className="pl-8 h-9 bg-white/5 border-white/10 text-sm" />
            </div>

            {creating && (
              <div className="glass rounded-xl p-3 border-primary/30">
                <Input value={newTitle} onChange={e => setNewTitle(e.target.value)}
                  placeholder="Note title..." className="h-8 text-sm bg-white/5 border-white/10 mb-2"
                  onKeyDown={e => { if (e.key === "Enter") handleCreate(); if (e.key === "Escape") setCreating(false); }}
                  autoFocus />
                <div className="flex gap-2">
                  <Button size="sm" className="h-7 text-xs flex-1 bg-primary text-white border-0" onClick={handleCreate}>Create</Button>
                  <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setCreating(false)}>Cancel</Button>
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto space-y-1">
              {(notes ?? []).map(note => (
                <div key={note.id}
                  className={`p-3 rounded-xl cursor-pointer transition-all group flex items-start justify-between gap-2 ${
                    selectedId === note.id ? "bg-primary/15 border border-primary/30" : "hover:bg-white/5 border border-transparent"
                  }`}
                  onClick={() => handleSelect(note.id)}>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{note.title}</div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                      <Clock className="w-2.5 h-2.5" />{new Date(note.updatedAt).toLocaleDateString()}
                    </div>
                  </div>
                  <Button size="icon" variant="ghost" className="w-6 h-6 opacity-0 group-hover:opacity-100 flex-shrink-0 text-red-400/60 hover:text-red-400"
                    onClick={e => { e.stopPropagation(); handleDelete(note.id); }}>
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              ))}
              {!notes?.length && !creating && (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  <div className="text-sm">No notes yet</div>
                </div>
              )}
            </div>
          </div>

          {/* Editor */}
          <div className="flex-1 glass rounded-2xl p-6 flex flex-col">
            {selectedId ? (
              <>
                <div className="flex items-center justify-between mb-4">
                  <Input value={editingTitle} onChange={e => setEditingTitle(e.target.value)}
                    className="text-xl font-bold bg-transparent border-none p-0 h-auto focus-visible:ring-0 text-foreground" />
                  <Button size="sm" onClick={handleSave} disabled={updateNote.isPending}
                    className="bg-primary text-white border-0 text-xs">
                    {updateNote.isPending ? "Saving..." : "Save"}
                  </Button>
                </div>
                <Textarea
                  value={editingContent}
                  onChange={e => setEditingContent(e.target.value)}
                  placeholder="Start writing your notes here..."
                  className="flex-1 bg-transparent border-none p-0 resize-none focus-visible:ring-0 text-sm leading-relaxed"
                  onBlur={handleSave}
                />
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-center">
                <div>
                  <FileText className="w-12 h-12 mx-auto mb-3 opacity-20" />
                  <div className="font-medium text-muted-foreground">Select a note or create a new one</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
