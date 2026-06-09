import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { 
  User, Mail, Shield, Calendar, Award, ThumbsUp, Lightbulb, 
  Users, CheckCircle2, ChevronRight, Activity, Cpu, Star
} from 'lucide-react';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalVotes: 0,
    totalTeams: 0,
    topCategories: [],
    bestPerformingIdea: null
  });

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const ideasRes = await api.get('/ideas', { params: { createdBy: user.username, size: 100 } });
      const ideasList = ideasRes.data.content || [];
      
      let totalVotesCount = 0;
      let totalTeamsCount = 0;
      const categoriesMap = {};
      let topIdea = null;
      let maxVotes = -1;

      const detailedIdeas = await Promise.all(ideasList.map(async (idea) => {
        let votes = 0;
        try {
          const voteRes = await api.get(`/vote/${idea.id}`);
          votes = voteRes.data || 0;
        } catch (e) {
          console.error("Failed to fetch votes for idea", idea.id, e);
        }

        totalVotesCount += votes;
        if (idea.teamId) {
          totalTeamsCount += 1;
        }

        // Categorize by tags
        (idea.tags || []).forEach(tag => {
          categoriesMap[tag] = (categoriesMap[tag] || 0) + 1;
        });

        const ideaWithVotes = { ...idea, voteCount: votes };
        if (votes > maxVotes) {
          maxVotes = votes;
          topIdea = ideaWithVotes;
        }

        return ideaWithVotes;
      }));

      // Sort categories
      const sortedCategories = Object.entries(categoriesMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([name]) => name);

      setIdeas(detailedIdeas);
      setStats({
        totalVotes: totalVotesCount,
        totalTeams: totalTeamsCount,
        topCategories: sortedCategories,
        bestPerformingIdea: topIdea
      });
    } catch (err) {
      console.error(err);
      toast.error("Failed to load profile details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchProfileData();
    }
  }, [user]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-32">
        <div className="animate-spin rounded-full h-12 w-12 border-2 border-slate-800 border-t-violet-500"></div>
      </div>
    );
  }

  // Enforce company email format (username@zapcg.com)
  let userEmail = user.email || `${user.username.toLowerCase()}@zapcg.com`;
  if (userEmail.includes('@')) {
    const [localPart] = userEmail.split('@');
    userEmail = `${localPart}@zapcg.com`;
  }
  const userRole = user.roles && user.roles.length > 0 ? user.roles[0] : 'Innovator';

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-16">
      
      {/* Profile Header Banner */}
      <div className="bg-slate-900/60 backdrop-blur-xl p-8 rounded-3xl border border-slate-800/80 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-violet-500 via-fuchsia-500 to-indigo-500"></div>
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-violet-600/10 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="bg-gradient-to-br from-violet-500 to-fuchsia-500 p-0.5 rounded-2xl shadow-xl shadow-violet-950/30">
              <div className="bg-slate-950 p-4 rounded-[14px]">
                <User className="w-10 h-10 text-violet-400" />
              </div>
            </div>
            
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <h1 className="text-3xl font-extrabold text-white tracking-tight">
                  @{user.username}
                </h1>
                <span className="px-2.5 py-0.5 text-[10px] font-bold bg-violet-500/15 text-violet-400 border border-violet-500/30 rounded-full uppercase tracking-wider">
                  {userRole}
                </span>
              </div>
              <p className="text-slate-400 text-sm flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-slate-500" /> {userEmail}
              </p>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2.5">
            <Link 
              to="/mypublish" 
              className="bg-slate-950/80 hover:bg-slate-950 text-slate-300 hover:text-white px-5 py-2.5 rounded-xl font-semibold text-xs border border-slate-800 hover:border-slate-700 transition-all"
            >
              Manage Pitches
            </Link>
            <button 
              onClick={() => navigate('/')} 
              className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-violet-950/20 hover:scale-[1.01] active:scale-[0.99] transition-all"
            >
              Pitch New Idea
            </button>
          </div>
        </div>
      </div>

      {/* Grid: Profile Statistics & Credentials */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left Column: Core Stats Cards */}
        <div className="md:col-span-1 space-y-6">
          <div className="bg-slate-900/50 backdrop-blur-xl p-6 rounded-3xl border border-slate-800/80 shadow-lg space-y-6 card-enter">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-violet-400" /> Performance Profile
            </h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-950/50 border border-slate-800/60 p-4 rounded-2xl text-center">
                <div className="text-2xl font-black text-white">{ideas.length}</div>
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-1">Pitches</div>
              </div>
              <div className="bg-slate-950/50 border border-slate-800/60 p-4 rounded-2xl text-center">
                <div className="text-2xl font-black text-white">{stats.totalVotes}</div>
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-1">Votes</div>
              </div>
            </div>

            <div className="space-y-3 pt-3 border-t border-slate-800/60">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-medium">Team Projects</span>
                <span className="text-white font-semibold">{stats.totalTeams}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-medium">Platform Rank Estimate</span>
                <span className="text-teal-400 font-semibold flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-teal-400 text-teal-400" /> Top {stats.totalVotes > 5 ? '10%' : '50%'}
                </span>
              </div>
            </div>
          </div>

          {/* Tag Specialties */}
          <div className="bg-slate-900/50 backdrop-blur-xl p-6 rounded-3xl border border-slate-800/80 shadow-lg space-y-4 card-enter">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
              Tag Specialties
            </h2>
            {stats.topCategories.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No tags associated yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {stats.topCategories.map((tag, idx) => (
                  <span 
                    key={idx}
                    className="bg-violet-500/10 text-violet-400 px-3 py-1 rounded-full text-xs font-semibold border border-violet-500/20"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Best Performing Idea + Pitched Ideas list */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Best Performing Card */}
          {stats.bestPerformingIdea && (
            <div className="bg-gradient-to-r from-violet-950/20 via-slate-900/50 to-slate-900/50 backdrop-blur-xl p-6 rounded-3xl border border-violet-500/20 shadow-lg relative overflow-hidden card-enter">
              <div className="absolute top-0 right-0 p-3 bg-violet-500/10 border-l border-b border-violet-500/20 rounded-bl-2xl">
                <Award className="w-5 h-5 text-violet-400" />
              </div>
              <span className="text-[10px] font-bold text-violet-400 uppercase tracking-widest">Best Performing Pitch</span>
              <h3 className="text-xl font-bold text-white mt-1.5 hover:text-violet-300 transition-colors">
                <Link to={`/idea/${stats.bestPerformingIdea.id}`}>{stats.bestPerformingIdea.title}</Link>
              </h3>
              <p className="text-slate-300 text-sm mt-2 line-clamp-2 leading-relaxed">
                {stats.bestPerformingIdea.description}
              </p>
              <div className="mt-4 flex items-center gap-2 bg-slate-950/40 w-fit px-3 py-1.5 rounded-xl border border-slate-850">
                <ThumbsUp className="w-3.5 h-3.5 text-violet-400 fill-violet-400" />
                <span className="text-xs font-bold text-white">{stats.bestPerformingIdea.voteCount} community support votes</span>
              </div>
            </div>
          )}

          {/* Pitched Ideas Feed */}
          <div className="bg-slate-900/50 backdrop-blur-xl p-6 rounded-3xl border border-slate-800/80 shadow-lg space-y-6 card-enter">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-teal-400" /> Pitch Activity Log
            </h2>
            
            {ideas.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-slate-800 rounded-2xl">
                <p className="text-slate-500 text-sm">You haven't pitched any ideas yet.</p>
                <Link to="/" className="text-violet-400 font-semibold hover:underline text-xs mt-2 block">
                  Pitch your first idea &rarr;
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {ideas.slice(0, 5).map((idea) => (
                  <Link 
                    key={idea.id}
                    to={`/idea/${idea.id}`}
                    className="flex justify-between items-center p-4 rounded-2xl bg-slate-950/40 border border-slate-850 hover:border-slate-800 hover:bg-slate-900/20 transition-all group cursor-pointer card-enter"
                  >
                    <div className="space-y-1 min-w-0">
                      <span className="font-semibold text-white group-hover:text-teal-300 transition-colors truncate block text-sm sm:text-base">
                        {idea.title}
                      </span>
                      <div className="flex gap-2 items-center">
                        <span className="text-[10px] text-slate-500 font-medium">
                          {idea.createdAt ? new Date(idea.createdAt).toLocaleDateString() : 'Recent'}
                        </span>
                        {idea.teamId && (
                          <span className="text-[9px] bg-teal-500/10 text-teal-400 border border-teal-500/20 px-1.5 py-0.5 rounded font-bold">Team</span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1.5 text-slate-400 group-hover:text-slate-300">
                        <ThumbsUp className="w-3.5 h-3.5 text-violet-400" />
                        <span className="text-xs font-bold">{idea.voteCount}</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-slate-300 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};

export default Profile;
