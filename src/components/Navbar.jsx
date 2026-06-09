import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LogOut, Lightbulb, User, Trophy, LayoutDashboard, 
  FolderHeart, BarChart2, Menu, X, Search 
} from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/login');
  };

  // Dispatches keydown event to open CommandPalette
  const triggerCommandPalette = () => {
    const event = new KeyboardEvent('keydown', {
      key: 'k',
      ctrlKey: true,
      metaKey: true,
      bubbles: true,
      cancelable: true
    });
    window.dispatchEvent(event);
  };

  return (
    <nav className="bg-slate-900/60 backdrop-blur-xl sticky top-0 z-50 border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* Logo & Desktop Nav Links */}
          <div className="flex items-center space-x-8">
            <Link to="/" className="flex items-center space-x-2.5 group">
              <div className="bg-teal-600/10 p-2 rounded-xl border border-teal-500/20 group-hover:bg-teal-600/20 group-hover:border-teal-500/40 transition-all duration-300">
                <Lightbulb className="w-6 h-6 text-teal-400 group-hover:text-teal-300 group-hover:scale-110 transition-transform duration-300" />
              </div>
              <span className="font-extrabold text-2xl tracking-tight bg-gradient-to-r from-teal-400 via-emerald-400 to-amber-400 bg-clip-text text-transparent group-hover:brightness-110 transition-all duration-300">
                IdeaSprint
              </span>
            </Link>

            {user && (
              <div className="hidden md:flex items-center space-x-2">
                <Link to="/" className="flex items-center space-x-1.5 text-slate-300 hover:text-white font-medium transition text-sm px-3 py-1.5 rounded-lg hover:bg-slate-800/50">
                  <LayoutDashboard className="w-4 h-4 text-slate-400" />
                  <span>Dashboard</span>
                </Link>
                <Link to="/leaderboard" className="flex items-center space-x-1.5 text-slate-300 hover:text-white font-medium transition text-sm px-3 py-1.5 rounded-lg hover:bg-slate-800/50">
                  <Trophy className="w-4 h-4 text-amber-400" />
                  <span>Leaderboard</span>
                </Link>
                <Link to="/mypublish" className="flex items-center space-x-1.5 text-slate-300 hover:text-white font-medium transition text-sm px-3 py-1.5 rounded-lg hover:bg-slate-800/50">
                  <FolderHeart className="w-4 h-4 text-emerald-400" />
                  <span>My Publish</span>
                </Link>
                <Link to="/analytics" className="flex items-center space-x-1.5 text-slate-300 hover:text-white font-medium transition text-sm px-3 py-1.5 rounded-lg hover:bg-slate-800/50">
                  <BarChart2 className="w-4 h-4 text-violet-400" />
                  <span>Analytics</span>
                </Link>
              </div>
            )}
          </div>
          
          {/* Right Section Actions */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <>
                {/* Global Command Palette search bar shortcut trigger */}
                <button 
                  onClick={triggerCommandPalette}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-slate-700/80 text-slate-400 hover:text-slate-200 transition-all text-xs font-semibold"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Search</span>
                  <kbd className="bg-slate-900 px-1 py-0.5 rounded text-[9px] font-mono border border-slate-800 text-slate-500">Ctrl+K</kbd>
                </button>

                {/* Profile Widget Card */}
                <Link 
                  to="/profile" 
                  className="flex items-center space-x-2.5 bg-slate-800/50 px-3.5 py-1.5 rounded-xl border border-slate-700/50 hover:border-violet-500/30 hover:bg-slate-800/80 transition-all"
                >
                  <div className="bg-slate-700/50 p-1 rounded-lg">
                    <User className="w-4 h-4 text-slate-300" />
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="font-semibold text-sm text-slate-200">@{user.username}</span>
                  </div>
                  {user.roles?.includes('ADMIN') && (
                    <span className="px-2 py-0.5 text-[9px] font-extrabold bg-violet-500/10 text-violet-400 border border-violet-500/30 rounded-full uppercase tracking-wider">
                      ADMIN
                    </span>
                  )}
                </Link>

                <button 
                  onClick={handleLogout} 
                  className="flex items-center space-x-1.5 text-rose-400 hover:text-rose-300 font-medium transition text-sm px-3 py-1.5 rounded-lg hover:bg-rose-500/5"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </>
            ) : (
              <div className="flex items-center space-x-4">
                <Link to="/login" className="text-slate-300 hover:text-white font-medium transition text-sm px-3 py-1.5 rounded-lg">
                  Log in
                </Link>
                <Link 
                  to="/register" 
                  className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-sm px-5 py-2.5 rounded-xl font-semibold shadow-lg shadow-violet-950/20 hover:shadow-violet-950/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger menu toggle */}
          <div className="flex md:hidden items-center gap-3">
            {user && (
              <button 
                onClick={triggerCommandPalette}
                className="p-2 bg-slate-950/60 rounded-xl border border-slate-800 text-slate-400"
              >
                <Search className="w-4 h-4" />
              </button>
            )}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-400 hover:text-white transition rounded-xl bg-slate-800/40 border border-slate-800"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-800/80 bg-slate-950/95 backdrop-blur-xl px-4 pt-4 pb-6 space-y-4 animate-enter">
          {user ? (
            <div className="space-y-3">
              <Link 
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 p-3 rounded-2xl bg-slate-900/50 border border-slate-800"
              >
                <div className="bg-violet-500/10 p-2 rounded-xl text-violet-400">
                  <User className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="font-bold text-sm text-white">@{user.username}</p>
                  <p className="text-[10px] text-slate-500 uppercase font-semibold">View Profile</p>
                </div>
              </Link>

              <div className="grid grid-cols-2 gap-2">
                <Link 
                  to="/" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 p-3 rounded-xl bg-slate-900/30 border border-slate-800/60 text-sm text-slate-300 hover:text-white"
                >
                  <LayoutDashboard className="w-4 h-4 text-slate-400" />
                  <span>Dashboard</span>
                </Link>
                <Link 
                  to="/leaderboard" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 p-3 rounded-xl bg-slate-900/30 border border-slate-800/60 text-sm text-slate-300 hover:text-white"
                >
                  <Trophy className="w-4 h-4 text-amber-400" />
                  <span>Leaderboard</span>
                </Link>
                <Link 
                  to="/mypublish" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 p-3 rounded-xl bg-slate-900/30 border border-slate-800/60 text-sm text-slate-300 hover:text-white"
                >
                  <FolderHeart className="w-4 h-4 text-emerald-400" />
                  <span>My Publish</span>
                </Link>
                <Link 
                  to="/analytics" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 p-3 rounded-xl bg-slate-900/30 border border-slate-800/60 text-sm text-slate-300 hover:text-white"
                >
                  <BarChart2 className="w-4 h-4 text-violet-400" />
                  <span>Analytics</span>
                </Link>
              </div>

              <button 
                onClick={handleLogout} 
                className="w-full flex items-center justify-center gap-2 bg-rose-500/10 text-rose-400 font-bold py-3 px-4 rounded-xl border border-rose-500/20 text-sm"
              >
                <LogOut className="w-4 h-4" /> Log out
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Link 
                to="/login" 
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 rounded-xl text-slate-300 font-medium hover:text-white text-sm"
              >
                Log in
              </Link>
              <Link 
                to="/register" 
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-bold text-sm shadow-lg shadow-violet-950/20"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
export { Navbar };
