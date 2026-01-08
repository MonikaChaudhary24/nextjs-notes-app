"use client";

import { useState, useEffect } from "react";

// Types for our Note
interface Note {
  _id?: string;
  title: string;
  content: string;
  createdAt?: string;
}

export default function Home() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load notes on component mount
  useEffect(() => {
    const fetchNotes = async () => {
      try {
        const res = await fetch("/api/notes");
        const data = await res.json();
        setNotes(data);
      } catch (e) { console.error("Fetch error", e); }
    };
    fetchNotes();
  }, []);

  const handleAddOrUpdate = async () => {
    if (!title || !content) return alert("Please fill in all fields");
    setIsSubmitting(true);
    
    try {
      // --- new portion ---
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content }),
      });

      if (res.ok) {
        const newNote = await res.json();
        setNotes([newNote, ...notes]); // for new notes
        
        // --- old portion ---
        setTitle("");
        setContent("");
        setEditingId(null);
      } else {
        alert("Server error: Note save nahi hua");
      }
    } catch (e) {
      console.error("Save error", e);
      alert("Connection fail ho gaya!");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
  if (!confirm("Are you sure?")) return;
  const res = await fetch("/api/notes", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id }),
  });
  if (res.ok) {
    setNotes(notes.filter((n) => n._id !== id));
  }
};

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans selection:bg-blue-100">
      {/* --- TOP NAVIGATION --- */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">N</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">
              Notes<span className="text-blue-600">Sync</span>
            </h1>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-500">
            <span className="hover:text-blue-600 cursor-pointer transition-colors">Dashboard</span>
            <span className="hover:text-blue-600 cursor-pointer transition-colors">Archive</span>
            <button className="bg-slate-900 text-white px-4 py-2 rounded-full text-xs hover:bg-slate-800 transition-all">
              Pro Version
            </button>
          </div>
        </div>
      </nav>

      {/* --- MAIN CONTENT --- */}
      <main className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* LEFT: Editor Panel */}
          <div className="lg:col-span-4">
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-[0_8px_30px_rgb(0,0,0,0.04)] sticky top-28">
              <div className="mb-6">
                <h2 className="text-2xl font-semibold text-slate-800">
                  {editingId ? "Edit Note" : "Create Note"}
                </h2>
                <p className="text-slate-500 text-sm mt-1">Organize your thoughts effortlessly.</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Title</label>
                  <input
                    type="text"
                    placeholder="E.g. Project Brainstorm"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full mt-1 px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 outline-none transition-all placeholder:text-slate-300"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Content</label>
                  <textarea
                    placeholder="What's on your mind?"
                    rows={6}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="w-full mt-1 px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 outline-none transition-all resize-none placeholder:text-slate-300"
                  />
                </div>

                <button
                  onClick={handleAddOrUpdate}
                  disabled={isSubmitting}
                  className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl shadow-lg shadow-blue-200 hover:shadow-blue-300 active:scale-[0.98] transition-all disabled:opacity-50"
                >
                  {isSubmitting ? "Syncing..." : editingId ? "Update Note" : "Save Note"}
                </button>
                
                {editingId && (
                  <button 
                    onClick={() => { setEditingId(null); setTitle(""); setContent(""); }}
                    className="w-full py-2 text-slate-400 text-sm hover:text-slate-600 transition-colors"
                  >
                    Cancel Editing
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT: Notes List */}
          <div className="lg:col-span-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
                Your Library
                <span className="text-sm font-normal bg-blue-50 text-blue-600 px-3 py-1 rounded-full border border-blue-100">
                  {notes.length} notes
                </span>
              </h2>
            </div>

            {notes.length === 0 ? (
              <div className="bg-white rounded-3xl border-2 border-dashed border-slate-200 p-20 text-center">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">📝</span>
                </div>
                <h3 className="text-slate-800 font-semibold text-lg">Your library is empty</h3>
                <p className="text-slate-400 text-sm mt-1">Start by adding your first note on the left.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {notes.map((note, index) => (
                  <div
                    key={index}
                    className="group bg-white p-6 rounded-[2rem] border border-slate-100 hover:border-blue-200 shadow-sm hover:shadow-[0_20px_40px_rgba(0,0,0,0.04)] transition-all duration-300 relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                       <button className="p-2 bg-white shadow-sm border border-slate-100 rounded-xl hover:text-blue-600 transition-colors">
                          <span className="text-xs font-bold">Edit</span>
                       </button>
                    </div>
                    
                    <h3 className="text-lg font-bold text-slate-800 group-hover:text-blue-600 transition-colors mb-2">
                      {note.title}
                    </h3>
                    <p className="text-slate-500 text-sm leading-relaxed mb-6 line-clamp-4">
                      {note.content}
                    </p>
                    
                    <div className="flex items-center justify-between mt-auto">
                      <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">
                        {new Date().toLocaleDateString()}
                      </span>
                      <button 
                        onClick={() => handleDelete(note._id!)}
                         className="text-red-400 hover:text-red-600 text-xs font-bold transition-colors">
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}