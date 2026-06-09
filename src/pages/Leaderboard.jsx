import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { Trophy, ThumbsUp, Crown, Medal, Award, Flame, Zap, Star, TrendingUp } from 'lucide-react';

const Leaderboard = () => {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const res = await api.get('/vote/leaderboard');
        setEntries(res.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();

    // Auto-refresh every 10 seconds for live feel
    const interval = setInterval(fetchLeaderboard, 10000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-32">
        <div className="animate-spin rounded-full h-12 w-12 border-2 border-slate-800 border-t-amber-500"></div>
      </div>
    );
  }

  const rankConfig = {
    1: {
      bg: 'bg-gradient-to-r from-amber-500/15 to-orange-500/10',
      border: 'border-amber-500/40',
      badgeBg: 'bg-gradient-to-br from-amber-400 to-orange-500',
      icon: <Crown className="w-5 h-5 text-white" />,
      label: 'text-amber-400',
      glow: 'shadow-amber-500/20 shadow-lg',
      bar: 'from-amber-500 via-orange-500 to-rose-500',
      voteBg: 'bg-amber-500/15 border-amber-500/30 text-amber-300',
    },
    2: {
      bg: 'bg-gradient-to-r from-slate-400/10 to-slate-500/5',
      border: 'border-slate-400/30',
      badgeBg: 'bg-gradient-to-br from-slate-300 to-slate-500',
      icon: <Medal className="w-5 h-5 text-white" />,
      label: 'text-slate-300',
      glow: 'shadow-slate-400/10 shadow-md',
      bar: 'from-slate-400 via-slate-500 to-slate-600',
      voteBg: 'bg-slate-400/15 border-slate-400/30 text-slate-300',
    },
    3: {
      bg: 'bg-gradient-to-r from-orange-600/10 to-amber-700/5',
      border: 'border-orange-500/30',
      badgeBg: 'bg-gradient-to-br from-orange-400 to-amber-700',
      icon: <Award className="w-5 h-5 text-white" />,
      label: 'text-orange-400',
      glow: 'shadow-orange-500/10 shadow-md',
      bar: 'from-orange-500 via-amber-600 to-yellow-600',
      voteBg: 'bg-orange-500/15 border-orange-500/30 text-orange-300',
    },
  };

  const maxVotes = entries[0]?.voteCount || 1;

  // Compute dense ranks: entries with equal voteCount share the same rank
  const rankedEntries = entries.map((entry, index) => {
    let rank = 1;
    for (let i = 0; i < index; i++) {
      if (entries[i].voteCount > entry.voteCount) rank++;
    }
    return { ...entry, rank };
  });

  // Detect which voteCount values have ties (more than one entry)
  const voteCounts = rankedEntries.map(e => e.voteCount);
  const tiedVoteCounts = new Set(
    voteCounts.filter((v, i, arr) => arr.indexOf(v) !== i)
  );

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      {/* Hero Banner */}
      <div className="relative overflow-hidden text-center bg-slate-900/60 backdrop-blur-xl p-12 rounded-3xl border border-slate-800/80 shadow-2xl shadow-slate-950/50">
        <div className="absolute inset-0 bg-gradient-to-br from-amber-600/8 via-transparent to-violet-600/8 pointer-events-none" />
        <div className="absolute top-0 left-1/3 w-96 h-96 bg-amber-500/6 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-72 h-72 bg-violet-600/6 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500" />
        {/* Trophy background decorative image */}
        <img 
          src="/leaderboard_trophy.png" 
          alt="" 
          className="absolute -right-10 -bottom-8 w-60 h-60 object-contain opacity-10 pointer-events-none select-none hidden sm:block"
        />

        <div className="relative z-10">
          {/* Podium Visual */}
          <div className="flex justify-center items-end gap-3 mb-6">
            {[2, 1, 3].map((pos) => {
              const entry = entries[pos - 1];
              const h = pos === 1 ? 'h-16' : pos === 2 ? 'h-11' : 'h-8';
              const color = pos === 1 ? 'from-amber-500 to-orange-500' : pos === 2 ? 'from-slate-400 to-slate-600' : 'from-orange-500 to-amber-700';
              return (
                <div key={pos} className="flex flex-col items-center gap-1">
                  {entry && (
                    <span className="text-[10px] font-bold text-slate-400 max-w-[60px] truncate text-center">{entry.title?.split(' ')[0]}</span>
                  )}
                  <div className={`w-10 ${h} bg-gradient-to-t ${color} rounded-t-lg opacity-60`} />
                  <span className="text-xs font-extrabold text-slate-400">#{pos}</span>
                </div>
              );
            })}
          </div>

          <div className="bg-amber-500/15 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-5 border border-amber-500/30 shadow-lg shadow-amber-500/20">
            <Trophy className="w-10 h-10 text-amber-400" style={{ filter: 'drop-shadow(0 0 12px rgba(245,158,11,0.6))' }} />
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
            Sprint{' '}
            <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 bg-clip-text text-transparent">
              Leaderboard
            </span>
          </h1>
          <p className="text-slate-400 mt-3 text-sm sm:text-base max-w-md mx-auto leading-relaxed">
            The most innovative ideas, ranked by community votes. Vote for the ideas that inspire you!
          </p>
          <div className="flex justify-center gap-6 mt-6">
            <div className="flex items-center gap-2 bg-emerald-500/10 px-3.5 py-1.5 rounded-full border border-emerald-500/20">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
              </span>
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">Live Updates</span>
            </div>
          </div>
          <div className="flex justify-center gap-6 mt-4">
            <div className="text-center">
              <div className="text-2xl font-extrabold text-white">{entries.length}</div>
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Ideas</div>
            </div>
            <div className="w-px bg-slate-800" />
            <div className="text-center">
              <div className="text-2xl font-extrabold text-white">{entries.reduce((s, e) => s + e.voteCount, 0)}</div>
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Votes</div>
            </div>
          </div>
        </div>
      </div>

      {/* Leaderboard List */}
      <div className="space-y-3">
        {entries.length === 0 ? (
          <div className="bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-slate-800/80 text-center py-20 px-8">
            <div className="bg-slate-800/50 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-slate-700/50">
              <Flame className="w-8 h-8 text-slate-600" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">No Votes Yet</h2>
            <p className="text-slate-400 text-sm max-w-xs mx-auto">Cast votes on ideas to see them appear on the leaderboard!</p>
          </div>
        ) : (
          rankedEntries.map((entry, index) => {
            const rank = entry.rank;
            const isTied = tiedVoteCounts.has(entry.voteCount);
            const isTopThree = rank <= 3;
            const cfg = rankConfig[rank] || null;
            const pct = Math.round((entry.voteCount / maxVotes) * 100);

            return (
              <div
                key={entry.ideaId}
                className={`relative overflow-hidden rounded-2xl border transition-all duration-300 group card-enter ${
                  isTopThree && cfg
                    ? `${cfg.bg} ${cfg.border} ${cfg.glow} hover:scale-[1.01]`
                    : 'bg-slate-900/50 border-slate-800/80 hover:border-slate-700/60 hover:bg-slate-900/70 backdrop-blur-xl'
                }`}
              >
                {/* Progress bar at bottom */}
                <div className="absolute bottom-0 left-0 h-[2px] bg-slate-800/80 w-full">
                  <div
                    className={`h-full bg-gradient-to-r ${isTopThree && cfg ? cfg.bar : 'from-violet-600 to-indigo-600'} transition-all duration-700`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex items-center gap-5 p-5 sm:p-6">
                  {/* Rank Badge */}
                  {isTopThree && cfg ? (
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg ${cfg.badgeBg}`}>
                      {cfg.icon}
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 bg-slate-800/60 border border-slate-700/50">
                      <span className="font-extrabold text-slate-400 text-lg">{rank}</span>
                    </div>
                  )}

                  {/* Idea Info */}
                  <div className="flex-grow min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        to={`/idea/${entry.ideaId}`}
                        className={`font-bold text-lg text-white truncate hover:underline decoration-2 underline-offset-2 transition-colors ${
                          isTopThree ? `hover:${cfg.label.replace('text-', 'text-')}` : 'hover:text-violet-300'
                        }`}
                      >
                        {entry.title}
                      </Link>
                      {rank === 1 && !isTied && (
                        <span className="flex items-center gap-1 bg-amber-500/15 border border-amber-500/30 text-amber-400 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider flex-shrink-0">
                          <Zap className="w-2.5 h-2.5" /> Hot
                        </span>
                      )}
                      {rank <= 3 && (
                        <span className={`text-[10px] font-extrabold uppercase tracking-wider ${cfg.label} flex-shrink-0`}>
                          {rank === 1 ? '🥇 Gold' : rank === 2 ? '🥈 Silver' : '🥉 Bronze'}
                        </span>
                      )}
                      {isTied && (
                        <span className="flex items-center gap-1 bg-violet-500/15 border border-violet-500/30 text-violet-300 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider flex-shrink-0">
                          🤝 Tied
                        </span>
                      )}
                    </div>
                    {/* Mini vote bar */}
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex-grow h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div
                      className={`h-full rounded-full bg-gradient-to-r ${isTopThree && cfg ? cfg.bar : 'from-violet-600 to-indigo-600'} transition-all`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-slate-500 font-semibold w-8 text-right">{pct}%</span>
                    </div>
                  </div>

                  {/* Vote Count */}
                  <div className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold border text-sm flex-shrink-0 ${
                    isTopThree && cfg ? cfg.voteBg : 'bg-violet-500/10 border-violet-500/20 text-violet-400'
                  }`}>
                    <ThumbsUp className="w-4 h-4" />
                    <span className="text-lg font-extrabold text-white">{entry.voteCount}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {entries.length > 0 && (
        <p className="text-center text-slate-600 text-xs font-medium flex items-center justify-center gap-1.5">
          <Star className="w-3 h-3" /> Rankings update in real-time as community votes come in
        </p>
      )}
    </div>
  );
};

export default Leaderboard;
