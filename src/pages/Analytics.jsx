import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  BarChart2, Lightbulb, Users, ThumbsUp, Hash, TrendingUp,
  Trophy, Crown, Sparkles, Activity, Flame, ArrowUpRight
} from 'lucide-react';

ChartJS.register(
  CategoryScale, LinearScale, BarElement, ArcElement,
  PointElement, LineElement, Tooltip, Legend, Filler
);

const Analytics = () => {
  const [ideas, setIdeas] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [ideasRes, lbRes] = await Promise.all([
          api.get('/ideas', { params: { size: 1000, sort: 'createdAt,desc' } }),
          api.get('/vote/leaderboard'),
        ]);
        setIdeas(ideasRes.data?.content || []);
        setLeaderboard(lbRes.data || []);
      } catch (err) {
        console.error('Analytics fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  // ---- Computed Stats ----
  const totalVotes = leaderboard.reduce((s, e) => s + e.voteCount, 0);
  const teamsCount = ideas.filter(i => i.teamId !== null && i.teamId !== undefined).length;
  const soloCount = ideas.length - teamsCount;

  // Tag frequency
  const tagCounts = {};
  ideas.forEach(idea => {
    (idea.tags || []).forEach(tag => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    });
  });
  const sortedTags = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]);
  const uniqueTagsCount = sortedTags.length;

  // Ideas per day (last 7 days)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split('T')[0];
  });
  const ideasPerDay = last7Days.map(day =>
    ideas.filter(i => i.createdAt?.startsWith(day)).length
  );
  const dayLabels = last7Days.map(d => {
    const date = new Date(d);
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  });

  // Average votes per idea
  const avgVotes = ideas.length > 0 ? (totalVotes / ideas.length).toFixed(1) : '0';

  // Top 5 from leaderboard
  const top5 = leaderboard.slice(0, 5);

  // ---- Chart configs ----
  const chartColors = [
    '#14b8a6', '#8b5cf6', '#f59e0b', '#ec4899',
    '#06b6d4', '#10b981', '#f43f5e', '#6366f1',
    '#a855f7', '#22d3ee',
  ];

  const tagChartData = {
    labels: sortedTags.slice(0, 8).map(([tag]) => `#${tag}`),
    datasets: [{
      label: 'Ideas per Tag',
      data: sortedTags.slice(0, 8).map(([, count]) => count),
      backgroundColor: chartColors.slice(0, 8).map(c => c + '40'),
      borderColor: chartColors.slice(0, 8),
      borderWidth: 2,
      borderRadius: 10,
      borderSkipped: false,
    }],
  };

  const tagChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0f172a',
        borderColor: '#1e293b',
        borderWidth: 1,
        titleFont: { family: 'Outfit', weight: 'bold' },
        bodyFont: { family: 'Outfit' },
        padding: 12,
        cornerRadius: 12,
      },
    },
    scales: {
      x: {
        ticks: { color: '#64748b', font: { family: 'Outfit', weight: '600', size: 11 } },
        grid: { display: false },
        border: { display: false },
      },
      y: {
        beginAtZero: true,
        ticks: { color: '#475569', font: { family: 'Outfit', size: 11 }, stepSize: 1 },
        grid: { color: '#1e293b40' },
        border: { display: false },
      },
    },
  };

  const teamDonutData = {
    labels: ['Team Formed', 'Solo Ideas'],
    datasets: [{
      data: [teamsCount, soloCount],
      backgroundColor: ['#14b8a6', '#1e293b'],
      hoverBackgroundColor: ['#2dd4bf', '#334155'],
      borderWidth: 0,
      spacing: 4,
      borderRadius: 6,
    }],
  };

  const donutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '72%',
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0f172a',
        borderColor: '#1e293b',
        borderWidth: 1,
        titleFont: { family: 'Outfit', weight: 'bold' },
        bodyFont: { family: 'Outfit' },
        padding: 12,
        cornerRadius: 12,
      },
    },
  };

  const timelineData = {
    labels: dayLabels,
    datasets: [{
      label: 'Ideas Published',
      data: ideasPerDay,
      borderColor: '#8b5cf6',
      backgroundColor: 'rgba(139, 92, 246, 0.08)',
      fill: true,
      tension: 0.45,
      pointRadius: 5,
      pointBackgroundColor: '#8b5cf6',
      pointBorderColor: '#0f172a',
      pointBorderWidth: 3,
      pointHoverRadius: 8,
      borderWidth: 3,
    }],
  };

  const timelineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0f172a',
        borderColor: '#1e293b',
        borderWidth: 1,
        titleFont: { family: 'Outfit', weight: 'bold' },
        bodyFont: { family: 'Outfit' },
        padding: 12,
        cornerRadius: 12,
      },
    },
    scales: {
      x: {
        ticks: { color: '#64748b', font: { family: 'Outfit', weight: '600', size: 10 } },
        grid: { display: false },
        border: { display: false },
      },
      y: {
        beginAtZero: true,
        ticks: { color: '#475569', font: { family: 'Outfit', size: 11 }, stepSize: 1 },
        grid: { color: '#1e293b40' },
        border: { display: false },
      },
    },
  };

  // Rank medal icons
  const rankMedals = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];

  if (loading) {
    return (
      <div className="flex justify-center items-center py-32">
        <div className="animate-spin rounded-full h-12 w-12 border-2 border-slate-800 border-t-violet-500" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-16">

      {/* Hero Banner */}
      <div className="relative overflow-hidden bg-slate-900/60 backdrop-blur-xl p-8 sm:p-10 rounded-3xl border border-slate-800/80 shadow-2xl shadow-slate-950/50">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-600/8 via-transparent to-teal-600/8 pointer-events-none" />
        <div className="absolute top-0 left-1/4 w-80 h-80 bg-violet-500/6 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-60 h-60 bg-teal-600/6 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-violet-500 via-fuchsia-500 to-teal-500" />

        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 bg-violet-500/10 px-3 py-1 rounded-full border border-violet-500/20">
              <Activity className="w-3.5 h-3.5 text-violet-400" />
              <span className="text-[10px] font-bold text-violet-400 uppercase tracking-widest">Platform Intelligence</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Analytics{' '}
              <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-teal-400 bg-clip-text text-transparent">
                Dashboard
              </span>
            </h1>
            <p className="text-slate-400 text-sm max-w-md">
              Real-time insights into platform activity, voting trends, and community engagement metrics.
            </p>
          </div>
          <div className="flex items-center gap-2 bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/20">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Live Data</span>
          </div>
        </div>
      </div>

      {/* Quick Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Ideas', value: ideas.length, icon: Lightbulb, color: 'teal', delta: `+${ideasPerDay[6] || 0} today` },
          { label: 'Total Votes', value: totalVotes, icon: ThumbsUp, color: 'violet', delta: `${avgVotes} avg/idea` },
          { label: 'Active Teams', value: teamsCount, icon: Users, color: 'amber', delta: `${ideas.length > 0 ? Math.round((teamsCount / ideas.length) * 100) : 0}% adoption` },
          { label: 'Unique Tags', value: uniqueTagsCount, icon: Hash, color: 'fuchsia', delta: `${sortedTags[0]?.[0] || '—'} top tag` },
        ].map((stat, i) => {
          const Icon = stat.icon;
          const colorMap = {
            teal: { bg: 'bg-teal-500/10', border: 'border-teal-500/20', text: 'text-teal-400' },
            violet: { bg: 'bg-violet-500/10', border: 'border-violet-500/20', text: 'text-violet-400' },
            amber: { bg: 'bg-amber-500/10', border: 'border-amber-500/20', text: 'text-amber-400' },
            fuchsia: { bg: 'bg-fuchsia-500/10', border: 'border-fuchsia-500/20', text: 'text-fuchsia-400' },
          };
          const c = colorMap[stat.color];
          return (
            <div key={i} className="bg-slate-900/50 backdrop-blur-xl p-5 rounded-2xl border border-slate-800/80 shadow-lg shadow-slate-950/20 hover:border-slate-700/60 transition-all group">
              <div className="flex items-center gap-3 mb-3">
                <div className={`${c.bg} p-2.5 rounded-xl border ${c.border}`}>
                  <Icon className={`w-5 h-5 ${c.text}`} />
                </div>
              </div>
              <div className="text-3xl font-black text-white mb-1">{stat.value}</div>
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">{stat.label}</div>
              <div className={`text-[10px] font-semibold ${c.text} mt-2 flex items-center gap-1`}>
                <ArrowUpRight className="w-3 h-3" />
                {stat.delta}
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row 1: Tag Distribution + Team Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar Chart: Ideas per Tag */}
        <div className="lg:col-span-2 bg-slate-900/50 backdrop-blur-xl p-6 rounded-3xl border border-slate-800/80 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="bg-teal-500/10 p-2.5 rounded-xl border border-teal-500/20">
                <BarChart2 className="w-5 h-5 text-teal-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Ideas by Category</h3>
                <p className="text-xs text-slate-500 font-medium">Distribution across technology domains</p>
              </div>
            </div>
          </div>
          <div className="h-64">
            {sortedTags.length > 0 ? (
              <Bar data={tagChartData} options={tagChartOptions} />
            ) : (
              <div className="flex items-center justify-center h-full text-slate-500 text-sm">
                No tags data available
              </div>
            )}
          </div>
        </div>

        {/* Donut Chart: Team vs Solo */}
        <div className="bg-slate-900/50 backdrop-blur-xl p-6 rounded-3xl border border-slate-800/80 shadow-lg">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/20">
              <Users className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Team Adoption</h3>
              <p className="text-xs text-slate-500 font-medium">Ideas with teams vs solo</p>
            </div>
          </div>
          <div className="h-48 flex items-center justify-center">
            <Doughnut data={teamDonutData} options={donutOptions} />
          </div>
          <div className="flex justify-center gap-6 mt-4">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-teal-500" />
              <span className="text-xs text-slate-400 font-semibold">Teams ({teamsCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-slate-700" />
              <span className="text-xs text-slate-400 font-semibold">Solo ({soloCount})</span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row 2: Timeline + Top Ideas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Line Chart: Ideas over time */}
        <div className="lg:col-span-2 bg-slate-900/50 backdrop-blur-xl p-6 rounded-3xl border border-slate-800/80 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="bg-violet-500/10 p-2.5 rounded-xl border border-violet-500/20">
                <TrendingUp className="w-5 h-5 text-violet-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Submission Trend</h3>
                <p className="text-xs text-slate-500 font-medium">Ideas published over the last 7 days</p>
              </div>
            </div>
          </div>
          <div className="h-64">
            <Line data={timelineData} options={timelineOptions} />
          </div>
        </div>

        {/* Top 5 Voted Ideas */}
        <div className="bg-slate-900/50 backdrop-blur-xl p-6 rounded-3xl border border-slate-800/80 shadow-lg">
          <div className="flex items-center gap-3 mb-5">
            <div className="bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/20">
              <Trophy className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Top Voted</h3>
              <p className="text-xs text-slate-500 font-medium">Highest-rated ideas</p>
            </div>
          </div>
          <div className="space-y-2.5">
            {top5.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-8">No votes yet</p>
            ) : (
              top5.map((entry, i) => (
                <Link
                  key={entry.ideaId}
                  to={`/idea/${entry.ideaId}`}
                  className={`flex items-center gap-3 p-3 rounded-xl border transition-all group hover:-translate-y-0.5 ${
                    i === 0
                      ? 'bg-amber-500/5 border-amber-500/20 hover:border-amber-500/40'
                      : 'bg-slate-950/40 border-slate-800/60 hover:border-slate-700/60'
                  }`}
                >
                  <span className="text-lg flex-shrink-0">{rankMedals[i]}</span>
                  <div className="flex-grow min-w-0">
                    <p className="text-sm font-bold text-white truncate group-hover:text-teal-300 transition-colors">
                      {entry.title}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 bg-slate-800/60 px-2.5 py-1 rounded-lg flex-shrink-0">
                    <ThumbsUp className="w-3 h-3 text-violet-400" />
                    <span className="text-sm font-extrabold text-white">{entry.voteCount}</span>
                  </div>
                </Link>
              ))
            )}
          </div>
          {top5.length > 0 && (
            <Link to="/leaderboard" className="flex items-center justify-center gap-1.5 text-xs font-bold text-violet-400 hover:text-violet-300 mt-4 transition">
              View Full Leaderboard <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Footer Note */}
      <p className="text-center text-slate-600 text-xs font-medium flex items-center justify-center gap-1.5">
        <Sparkles className="w-3 h-3" /> Analytics refresh automatically with the latest platform data
      </p>
    </div>
  );
};

export default Analytics;
