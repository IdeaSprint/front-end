import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { ThumbsUp, Users, ArrowRight, FolderHeart, ShieldAlert, Sparkles, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const MyPublish = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMyData = async () => {
    try {
      setLoading(true);
      const ideasRes = await api.get('/ideas', { params: { createdBy: user.username, size: 50 } });
      const ideasList = ideasRes.data.content || [];
      
      const detailedIdeas = await Promise.all(ideasList.map(async (idea) => {
        let votes = 0;
        let teamDetails = null;
        
        try {
          const voteRes = await api.get(`/vote/${idea.id}`);
          votes = voteRes.data || 0;
        } catch (e) {
          console.error("Failed to fetch votes for idea", idea.id, e);
        }
        
        if (idea.teamId) {
          try {
            const teamRes = await api.get(`/teams/${idea.teamId}`);
            teamDetails = teamRes.data;
          } catch (e) {
            console.error("Failed to fetch team details for team", idea.teamId, e);
          }
        }
        
        return {
          ...idea,
          voteCount: votes,
          team: teamDetails
        };
      }));
      
      setIdeas(detailedIdeas);
    } catch (err) {
      toast.error("Failed to load your published ideas.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchMyData();
    }
  }, [user]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-32">
        <div className="animate-spin rounded-full h-12 w-12 border-2 border-slate-800 border-t-emerald-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-16">
      {/* Header Banner */}
      <div className="bg-slate-900/60 backdrop-blur-xl p-8 rounded-3xl border border-slate-800/80 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500"></div>
        <div className="absolute -top-12 -right-12 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
              <FolderHeart className="w-8 h-8 text-emerald-400" /> My Published Ideas
            </h1>
            <p className="text-slate-400 text-sm max-w-xl">
              Track authorization states, monitor active collaboration teams, and review vote counts for the projects you published.
            </p>
          </div>
          <button 
            onClick={() => navigate('/')} 
            className="flex-shrink-0 bg-slate-950/80 hover:bg-slate-950 text-slate-300 hover:text-white px-5 py-2.5 rounded-xl font-semibold text-sm border border-slate-800 hover:border-slate-700 transition-all flex items-center gap-1.5"
          >
            Create New Idea <Sparkles className="w-4 h-4 text-emerald-400" />
          </button>
        </div>
      </div>

      {/* Ideas List */}
      {ideas.length === 0 ? (
        <div className="text-center py-20 bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-3xl p-8">
          <div className="bg-emerald-500/10 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-emerald-500/20">
            <FolderHeart className="w-8 h-8 text-emerald-400" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">No Published Ideas Yet</h2>
          <p className="text-slate-400 text-sm max-w-sm mx-auto mb-6">
            You haven't published any ideas yet. Start a new innovation proposal and build a team to get started!
          </p>
          <button 
            onClick={() => navigate('/')} 
            className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:from-emerald-500 hover:to-teal-500 transition-all text-sm shadow-lg shadow-emerald-950/20"
          >
            Pitch an Idea
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {ideas.map((idea) => (
            <div 
              key={idea.id} 
              className="bg-slate-900/60 backdrop-blur-xl p-8 rounded-3xl border border-slate-800/80 shadow-2xl relative overflow-hidden transition-all hover:border-slate-700/60 group"
            >
              {/* Left accent stripe */}
              <div className="absolute top-0 left-0 w-[4px] h-full bg-gradient-to-b from-emerald-500 to-teal-500 rounded-l-3xl"></div>
              
              <div className="flex flex-col md:flex-row gap-8 justify-between">
                {/* Left Side: Idea details */}
                <div className="flex-grow space-y-4">
                  <div>
                    <Link to={`/idea/${idea.id}`}>
                      <h2 className="text-2xl font-bold text-white hover:text-emerald-400 transition-colors">
                        {idea.title}
                      </h2>
                    </Link>
                    {idea.tags && idea.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2.5">
                        {idea.tags.map((tag, idx) => (
                          <span 
                            key={idx} 
                            className="bg-emerald-500/10 text-emerald-400 px-2.5 py-0.5 rounded-full text-xs font-semibold border border-emerald-500/20"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  <p className="text-slate-300 text-sm leading-relaxed line-clamp-3 max-w-3xl">
                    {idea.description}
                  </p>
                  
                  {/* Team Members Section */}
                  <div className="pt-4 border-t border-slate-800/60">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-cyan-400" /> Collaboration Team
                    </h3>
                    
                    {!idea.team ? (
                      <div className="flex items-center gap-2 text-slate-500 text-xs py-1">
                        <ShieldAlert className="w-4 h-4 text-amber-500/60" />
                        <span>No collaboration team has been created for this idea.</span>
                        <Link to={`/idea/${idea.id}`} className="text-cyan-400 hover:underline font-semibold ml-1">
                          Create Team &rarr;
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p className="text-xs text-slate-400 font-semibold mb-2">
                          Team Name: <span className="text-white">"{idea.team.name}"</span> ({idea.team.members?.length || 0}/{idea.team.maxMembers} members)
                        </p>
                        
                        {!idea.team.members || idea.team.members.length === 0 ? (
                          <p className="text-xs text-slate-500 italic">No members have joined this team yet.</p>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                            {idea.team.members.map((member) => (
                              <div 
                                key={member.id} 
                                className="flex items-center gap-2 bg-slate-950/60 px-3 py-2 rounded-xl border border-slate-850"
                              >
                                <CheckCircle className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                                <div className="flex flex-col min-w-0">
                                  <span className="text-xs font-bold text-slate-200 truncate">@{member.userName}</span>
                                  <span className="text-[10px] text-slate-500 font-semibold truncate capitalize">{member.role || 'Member'}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Side: Quick stats */}
                <div className="flex flex-row md:flex-col justify-between items-center md:items-end flex-shrink-0 gap-6 md:w-36">
                  {/* Vote Count Card */}
                  <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 w-full text-center flex md:flex-col items-center justify-center gap-2">
                    <ThumbsUp className="w-5 h-5 text-emerald-400" />
                    <div>
                      <div className="text-2xl font-extrabold text-white">{idea.voteCount}</div>
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Votes</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyPublish;
