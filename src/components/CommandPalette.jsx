import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { 
  Search, LayoutDashboard, Trophy, FolderHeart, BarChart2, 
  User, Lightbulb, Sparkles, X, CornerDownLeft, Terminal
} from 'lucide-react';

const CommandPalette = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  // Core navigation items
  const navItems = [
    { title: 'Go to Dashboard', path: '/', icon: LayoutDashboard, category: 'Navigation' },
    { title: 'View Leaderboard', path: '/leaderboard', icon: Trophy, category: 'Navigation' },
    { title: 'View My Published Ideas', path: '/mypublish', icon: FolderHeart, category: 'Navigation' },
    { title: 'Platform Analytics Dashboard', path: '/analytics', icon: BarChart2, category: 'Navigation' },
    { title: 'My Profile Settings', path: '/profile', icon: User, category: 'Navigation' },
  ];

  // Hotkey listener: Ctrl+K or Cmd+K
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Fetch matched ideas on query change
  useEffect(() => {
    if (!isOpen) return;
    if (query.trim() === '') {
      setIdeas([]);
      setSelectedIndex(0);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.get('/ideas', { params: { search: query, size: 5 } });
        setIdeas(res.data?.content || []);
        setSelectedIndex(0);
      } catch (err) {
        console.error("Command palette search error:", err);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(delayDebounceFn);
  }, [query, isOpen]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setIdeas([]);
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 100);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [isOpen]);

  // Handle arrow navigation and enters
  const handleKeyDown = (e) => {
    const totalResults = navItems.length + ideas.length;
    if (totalResults === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % totalResults);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + totalResults) % totalResults);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      triggerSelection(selectedIndex);
    }
  };

  const triggerSelection = (index) => {
    if (index < navItems.length) {
      const item = navItems[index];
      navigate(item.path);
    } else {
      const idea = ideas[index - navItems.length];
      navigate(`/idea/${idea.id}`);
    }
    setIsOpen(false);
  };

  // Scroll to active index
  useEffect(() => {
    if (!listRef.current) return;
    const activeEl = listRef.current.children[selectedIndex];
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  if (!user || !isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] px-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-md transition-opacity"
        onClick={() => setIsOpen(false)}
      />

      {/* Palette Container */}
      <div className="relative w-full max-w-xl bg-slate-900/90 backdrop-blur-xl border border-slate-800/80 rounded-2xl shadow-2xl shadow-slate-950 overflow-hidden flex flex-col max-h-[50vh] transition-all animate-enter">
        {/* Glow bar */}
        <div className="h-[2px] w-full bg-gradient-to-r from-teal-500 via-violet-500 to-amber-500"></div>

        {/* Input area */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-800/80">
          <Search className="w-5 h-5 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            className="flex-grow bg-transparent border-none outline-none text-slate-100 placeholder-slate-500 text-sm font-medium"
            placeholder="Search ideas or type commands... (e.g. 'analytics', 'dashboard')"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <kbd className="hidden sm:inline-flex h-5 select-none items-center gap-0.5 rounded border border-slate-800 bg-slate-950 px-1.5 font-mono text-[10px] font-medium text-slate-400">
            ESC
          </kbd>
          <button onClick={() => setIsOpen(false)} className="text-slate-500 hover:text-slate-300">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results Area */}
        <div ref={listRef} className="flex-grow overflow-y-auto p-2 space-y-1">
          {/* Section: Static Navigation Items */}
          {query.trim() === '' && (
            <>
              <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-violet-400" /> General Commands
              </div>
              {navItems.map((item, index) => {
                const Icon = item.icon;
                const isSelected = selectedIndex === index;
                return (
                  <button
                    key={index}
                    onClick={() => triggerSelection(index)}
                    onMouseEnter={() => setSelectedIndex(index)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-all ${
                      isSelected 
                        ? 'bg-slate-800/60 text-white border-l-2 border-violet-500' 
                        : 'text-slate-300 hover:bg-slate-800/20'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${isSelected ? 'text-violet-400' : 'text-slate-400'}`} />
                      <span className="text-xs font-semibold">{item.title}</span>
                    </div>
                    {isSelected && (
                      <span className="text-[10px] text-slate-500 font-bold flex items-center gap-0.5 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">
                        Enter <CornerDownLeft className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </button>
                );
              })}
            </>
          )}

          {/* Section: Dynamic Search Results */}
          {query.trim() !== '' && (
            <>
              <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5 text-teal-400" /> Idea Pitch Matches
              </div>

              {loading ? (
                <div className="text-center py-6 text-slate-500 text-xs font-semibold">
                  Searching the sprint registry...
                </div>
              ) : ideas.length === 0 ? (
                <div className="text-center py-6 text-slate-500 text-xs italic">
                  No pitched ideas match "{query}"
                </div>
              ) : (
                ideas.map((idea, index) => {
                  const globalIndex = navItems.length + index;
                  const isSelected = selectedIndex === globalIndex;
                  return (
                    <button
                      key={idea.id}
                      onClick={() => triggerSelection(globalIndex)}
                      onMouseEnter={() => setSelectedIndex(globalIndex)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-all ${
                        isSelected 
                          ? 'bg-slate-800/60 text-white border-l-2 border-teal-500' 
                          : 'text-slate-300 hover:bg-slate-800/20'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Lightbulb className={`w-4 h-4 flex-shrink-0 ${isSelected ? 'text-teal-400' : 'text-slate-400'}`} />
                        <div className="truncate">
                          <p className="text-xs font-semibold">{idea.title}</p>
                          <p className="text-[10px] text-slate-500 truncate mt-0.5">{idea.description}</p>
                        </div>
                      </div>
                      {isSelected && (
                        <span className="text-[10px] text-slate-500 font-bold flex items-center gap-0.5 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800 flex-shrink-0">
                          Enter <CornerDownLeft className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </>
          )}
        </div>

        {/* Footer shortcuts helper */}
        <div className="px-4 py-2 bg-slate-950/60 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-500 font-bold">
          <div className="flex gap-4">
            <span>↑↓ to navigate</span>
            <span>ESC to close</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded">Ctrl + K</span>
            <span>global shortcut</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
export { CommandPalette };
