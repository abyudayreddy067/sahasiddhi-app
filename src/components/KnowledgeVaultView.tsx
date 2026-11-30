'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import {
  BookOpen,
  Plus,
  Search,
  Star,
  Tag,
  Share2,
  Lock,
  Layers,
  Sparkles,
  Bookmark
} from 'lucide-react';

export const KnowledgeVaultView: React.FC = () => {
  const { currentUser, knowledgeNotes, saveKnowledgeNote } = useApp();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'Book Summary' | 'DSA & System Design' | 'Mindset' | 'Life Lesson' | 'Finance' | 'Career'>('DSA & System Design');
  const [content, setContent] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  const [isShared, setIsShared] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const userNotes = knowledgeNotes.filter((n) => n.user_id === currentUser.id || n.is_shared);

  const filteredNotes = userNotes.filter((note) => {
    const matchesSearch =
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCat = selectedCategory === 'all' || note.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    saveKnowledgeNote({
      user_id: currentUser.id,
      title,
      category,
      content,
      tags,
      is_favorite: isFavorite,
      is_shared: isShared
    });

    setTitle('');
    setContent('');
    setTagsInput('');
    setIsFavorite(false);
    setIsShared(false);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Banner */}
      <div className="bg-white border border-[#E8E2D5] rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#A16207] uppercase tracking-wider mb-1">
              <BookOpen className="w-4 h-4 text-[#C2820C]" />
              <span>Personal Knowledge Management (PKM)</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-serif font-bold text-[#2B2521]">
              Personal Knowledge Vault
            </h1>
            <p className="text-xs sm:text-sm text-[#78716C] mt-1">
              Capture mental models, DSA algorithms, book summaries, and life lessons. Optionally share select insights with your friend.
            </p>
          </div>

          {/* Search Bar */}
          <div className="flex items-center gap-2 bg-[#FAF8F5] border border-[#E8E2D5] rounded-2xl px-3.5 py-2 w-full sm:w-64">
            <Search className="w-4 h-4 text-[#78716C]" />
            <input
              type="text"
              placeholder="Search concepts, tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent text-xs text-[#2B2521] outline-none w-full"
            />
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pt-5 mt-5 border-t border-[#E8E2D5] no-scrollbar text-xs">
          {['all', 'DSA & System Design', 'Book Summary', 'Mindset', 'Life Lesson', 'Finance', 'Career'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition-all capitalize font-semibold ${
                selectedCategory === cat
                  ? 'bg-[#F5EEDC] text-[#9A6700] border border-[#DFD3BA]'
                  : 'bg-white border border-[#E8E2D5] text-[#78716C] hover:text-[#2B2521]'
              }`}
            >
              {cat === 'all' ? 'All Knowledge' : cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Add Note Form */}
        <form onSubmit={handleSaveNote} className="lg:col-span-1 bg-white border border-[#E8E2D5] rounded-3xl p-6 space-y-4 shadow-sm">
          <h3 className="text-sm font-serif font-bold text-[#2B2521] flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#C2820C]" /> Capture New Insight
          </h3>

          <div>
            <label className="text-xs font-semibold text-[#78716C] block mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as any)}
              className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none"
            >
              <option value="DSA & System Design">DSA &amp; System Design</option>
              <option value="Book Summary">Book Summary &amp; Key Ideas</option>
              <option value="Mindset">Mindset &amp; Philosophy</option>
              <option value="Life Lesson">Life Lesson / Mistake Debrief</option>
              <option value="Finance">Financial Principles</option>
              <option value="Career">Career &amp; Placement Prep</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-[#78716C] block mb-1">Concept Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Inverted Index vs B-Trees, Stoic Amor Fati"
              className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#78716C] block mb-1">Tags (comma separated)</label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="e.g. algorithms, trees, database"
              className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#78716C] block mb-1">Knowledge Content</label>
            <textarea
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Detailed synthesis, core formulas, code snippet thoughts or key excerpts..."
              rows={5}
              className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none font-mono"
            />
          </div>

          <div className="flex items-center justify-between pt-1 text-xs">
            <label className="flex items-center gap-1.5 cursor-pointer text-[#78716C]">
              <input
                type="checkbox"
                checked={isFavorite}
                onChange={(e) => setIsFavorite(e.target.checked)}
                className="accent-[#C2820C]"
              />
              <span>Favorite</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer text-[#78716C]">
              <input
                type="checkbox"
                checked={isShared}
                onChange={(e) => setIsShared(e.target.checked)}
                className="accent-[#15803D]"
              />
              <span>Share with Friend</span>
            </label>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-[#C2820C] hover:bg-[#A16207] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
          >
            Save to Vault
          </button>
        </form>

        {/* Vault Notes Cards */}
        <div className="lg:col-span-2 bg-white border border-[#E8E2D5] rounded-3xl p-6 space-y-4 shadow-sm">
          <h3 className="text-sm font-serif font-bold text-[#2B2521] flex items-center justify-between">
            <span>Stored Vault Notes</span>
            <span className="text-xs text-[#C2820C] font-semibold">{filteredNotes.length} entries</span>
          </h3>

          {filteredNotes.length === 0 ? (
            <p className="text-xs text-[#78716C] py-16 text-center italic">
              No notes found matching your criteria. Start building your personal vault!
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredNotes.map((note) => (
                <div key={note.id} className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8E2D5] space-y-2.5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-[#FAF5EC] text-[#A16207] border border-[#DFD7C7] text-[10px] font-bold">
                        {note.category}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {note.is_shared && (
                          <span title="Shared with friend" className="p-1 rounded bg-[#EBF5ED] text-[#15803D]">
                            <Share2 className="w-3 h-3" />
                          </span>
                        )}
                        {note.is_favorite && (
                          <Star className="w-3.5 h-3.5 text-[#C2820C] fill-[#C2820C]" />
                        )}
                      </div>
                    </div>

                    <h4 className="text-xs font-bold text-[#2B2521] mt-2 font-serif">{note.title}</h4>
                    <p className="text-xs text-[#78716C] mt-1 whitespace-pre-wrap line-clamp-4 font-mono text-[11px]">
                      {note.content}
                    </p>
                  </div>

                  {note.tags.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1 pt-2 border-t border-[#E8E2D5]/70">
                      {note.tags.map((tag) => (
                        <span key={tag} className="px-1.5 py-0.2 rounded bg-white text-[10px] text-[#78716C] border border-[#E8E2D5]">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
