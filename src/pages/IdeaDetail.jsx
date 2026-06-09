import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import confetti from 'canvas-confetti';
import { ArrowLeft, Users, ThumbsUp, Plus, Edit, Trash2, Video, UserPlus, UserMinus, Sparkles, AlertCircle, X, Zap, Crown, CheckCircle, ExternalLink } from 'lucide-react';

const IdeaDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const getTagBadgeStyles = (t) => {
    const clean = t.toLowerCase();
    if (clean.includes('ai') || clean.includes('ml') || clean.includes('brain') || clean.includes('deep')) {
      return 'bg-violet-500/10 text-violet-400 border-violet-500/20 hover:bg-violet-500/25';
    }
    if (clean.includes('web3') || clean.includes('block') || clean.includes('crypto') || clean.includes('ledger') || clean.includes('chain') || clean.includes('cpu')) {
      return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20 hover:bg-cyan-500/25';
    }
    if (clean.includes('green') || clean.includes('eco') || clean.includes('sustain') || clean.includes('leaf') || clean.includes('carbon')) {
      return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/25';
    }
    if (clean.includes('saas') || clean.includes('cloud') || clean.includes('api') || clean.includes('platform') || clean.includes('layers')) {
      return 'bg-pink-500/10 text-pink-400 border-pink-500/20 hover:bg-pink-500/25';
    }
    if (clean.includes('fin') || clean.includes('pay') || clean.includes('money') || clean.includes('coin') || clean.includes('dollar')) {
      return 'bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/25';
    }
    return 'bg-slate-800/40 text-slate-300 border-slate-800/80 hover:bg-slate-850';
  };

  const [idea, setIdea] = useState(null);
  const [team, setTeam] = useState(null);
  const [voteCount, setVoteCount] = useState(0);
  const [hasVoted, setHasVoted] = useState(false);
  const [demos, setDemos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [showTeamForm, setShowTeamForm] = useState(false);
  const [teamName, setTeamName] = useState('');
  const [maxMembers, setMaxMembers] = useState(3);
  const [showJoinForm, setShowJoinForm] = useState(null);
  const [memberRole, setMemberRole] = useState('');
  const [showDemoForm, setShowDemoForm] = useState(false);
  const [demoTitle, setDemoTitle] = useState('');
  const [demoDesc, setDemoDesc] = useState('');
  const [demoUrl, setDemoUrl] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const ideaRes = await api.get(`/ideas/${id}`);
      const ideaData = ideaRes.data;
      setIdea(ideaData);
      setEditTitle(ideaData.title);
      setEditDesc(ideaData.description);
      try { const r = await api.get(`/vote/${id}`); setVoteCount(r.data || 0); } catch {}
      try { const r = await api.get(`/vote/${id}/has-voted`); setHasVoted(r.data || false); } catch {}
      try { const r = await api.get(`/demos/idea/${id}`); setDemos(r.data || []); } catch {}
      if (ideaData.teamId) {
        try { const r = await api.get(`/teams/${ideaData.teamId}`); setTeam(r.data); } catch {}
      } else { setTeam(null); }
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [id]);

  const handleVote = async () => {
    try {
      await api.post('/vote', { ideaId: parseInt(id) });
      
      if (!hasVoted) {
        // Fire confetti burst
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.65 },
          colors: ['#14b8a6', '#8b5cf6', '#f59e0b', '#ec4899', '#06b6d4'],
        });
        // Rich custom toast
        toast.custom((t) => (
          <div className={`${t.visible ? 'animate-enter' : 'animate-leave'} bg-gradient-to-r from-emerald-900/90 to-teal-900/90 backdrop-blur-xl px-6 py-4 rounded-2xl border border-emerald-500/30 shadow-2xl shadow-emerald-950/40 flex items-center gap-3 max-w-sm`}>
            <div className="bg-emerald-500/20 p-2 rounded-xl border border-emerald-500/30">
              <ThumbsUp className="w-5 h-5 text-emerald-400 fill-emerald-400" />
            </div>
            <div>
              <p className="font-bold text-white text-sm">Vote Registered! 🎉</p>
              <p className="text-emerald-300/80 text-xs mt-0.5">This idea now has {voteCount + 1} votes</p>
            </div>
          </div>
        ), { duration: 3000 });
      } else {
        toast('Vote removed', { icon: '👋' });
      }
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to update vote'); }
  };

  const handleUpdateIdea = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/ideas/${id}`, { title: editTitle, description: editDesc, tags: idea.tags || [], teamId: idea.teamId });
      setIsEditing(false);
      toast.success('Idea updated!');
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to update'); }
  };

  const handleDeleteIdea = async () => {
    if (window.confirm('Delete this idea?')) {
      try {
        await api.delete(`/ideas/${id}`);
        toast.success('Idea deleted.');
        navigate('/');
      } catch (err) { toast.error(err.response?.data?.message || 'Failed to delete'); }
    }
  };

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/teams', { name: teamName, ideaId: parseInt(id), maxMembers: parseInt(maxMembers) });
      await api.put(`/ideas/${id}`, { title: idea.title, description: idea.description, tags: idea.tags || [], teamId: res.data.id });
      setShowTeamForm(false); setTeamName('');
      toast.success('Team created!');
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to create team'); }
  };

  const handleJoinTeam = async (e) => {
    e.preventDefault();
    if (!team) return;
    try {
      await api.post(`/teams/${team.id}/join`, { userName: user.username, role: memberRole });
      setShowJoinForm(null); setMemberRole('');
      toast.success('Joined team!');
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to join team'); }
  };

  const handleLeaveTeam = async () => {
    if (!team || !window.confirm('Leave this team?')) return;
    try {
      await api.delete(`/teams/${team.id}/leave`, { data: { userName: user.username } });
      toast.success('Left team.');
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to leave team'); }
  };

  const handleUploadDemo = async (e) => {
    e.preventDefault();
    try {
      await api.post('/demos/upload', { ideaId: parseInt(id), videoUrl: demoUrl, title: demoTitle, description: demoDesc });
      setShowDemoForm(false); setDemoTitle(''); setDemoDesc(''); setDemoUrl('');
      toast.success('Demo uploaded!');
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to upload demo'); }
  };

  if (loading) return (
    <div className="flex justify-center items-center py-32">
      <div className="animate-spin rounded-full h-12 w-12 border-2 border-slate-800 border-t-violet-500" />
    </div>
  );

  if (!idea) return (
    <div className="max-w-md mx-auto text-center py-20">
      <div className="bg-rose-500/10 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-rose-500/20">
        <AlertCircle className="w-8 h-8 text-rose-400" />
      </div>
      <h2 className="text-2xl font-bold text-white">Idea Not Found</h2>
      <button onClick={() => navigate('/')} className="mt-4 text-violet-400 font-semibold hover:underline text-sm">← Back to explore</button>
    </div>
  );

  const isOwner = !idea?.createdBy || (user && idea?.createdBy === user.username);
  const memberCount = (team?.members || []).length;
  const isMember = (team?.members || []).some(m => m.userName === user.username);

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      {/* Back */}
      <button onClick={() => navigate(-1)} className="flex items-center text-slate-400 hover:text-violet-400 transition font-medium text-sm group">
        <ArrowLeft className="w-4 h-4 mr-1.5 group-hover:-translate-x-0.5 transition-transform" /> Back to Explore
      </button>

      {/* Main Idea Card */}
      <div className="bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-slate-800/80 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-500" />
        <div className="absolute top-0 left-0 w-[3px] h-full bg-gradient-to-b from-violet-500 to-indigo-500" />
        <div className="absolute -top-20 -right-20 w-60 h-60 bg-violet-500/5 rounded-full blur-3xl pointer-events-none" />

        {isEditing ? (
          <form onSubmit={handleUpdateIdea} className="p-8 ml-3 space-y-4">
            <input type="text" value={editTitle} onChange={e => setEditTitle(e.target.value)}
              className="w-full text-2xl font-bold px-4 py-3 rounded-xl border border-slate-800 focus:border-violet-500 outline-none bg-slate-950/50 text-white" required />
            <textarea value={editDesc} onChange={e => setEditDesc(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-800 focus:border-violet-500 outline-none bg-slate-950/50 text-slate-300 resize-none" rows="4" required />
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setIsEditing(false)} className="px-5 py-2.5 text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-xl transition font-medium text-sm">Cancel</button>
              <button type="submit" className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:from-violet-500 hover:to-indigo-500 transition-all text-sm shadow-lg">Save Changes</button>
            </div>
          </form>
        ) : (
          <div className="p-8 ml-3">
            <div className="flex justify-between items-start gap-6">
              <div className="flex-grow space-y-4 min-w-0">
                <div>
                  <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">{idea.title}</h1>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    <span className="text-xs text-slate-500 font-medium">Published by</span>
                    <span className="bg-violet-500/10 border border-violet-500/20 text-violet-400 px-2.5 py-0.5 rounded-full text-xs font-bold">@{idea.createdBy || 'anonymous'}</span>
                    {idea.createdByEmail && <span className="text-xs text-slate-500">{idea.createdByEmail}</span>}
                  </div>
                </div>
                <p className="text-slate-300 text-base leading-relaxed">{idea.description}</p>
                {idea.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {idea.tags.map((tag, i) => (
                      <span 
                        key={i} 
                        className={`px-3 py-1 rounded-full text-xs font-semibold border transition ${getTagBadgeStyles(tag)}`}
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col items-end gap-3 flex-shrink-0">
                {/* Vote Button */}
                <button onClick={handleVote}
                  className={`flex flex-col items-center px-5 py-4 rounded-2xl transition-all border group w-24 ${
                    hasVoted
                      ? 'bg-emerald-500/15 border-emerald-500/30 hover:bg-emerald-500/25 shadow-lg shadow-emerald-500/10'
                      : 'bg-violet-500/10 border-violet-500/20 hover:bg-violet-500/20 hover:border-violet-500/40'
                  }`}
                >
                  <ThumbsUp className={`w-6 h-6 mb-1 group-hover:scale-110 transition-transform ${hasVoted ? 'fill-emerald-400 text-emerald-400' : 'text-violet-400'}`} />
                  <span className="font-extrabold text-xl text-white">{voteCount}</span>
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${hasVoted ? 'text-emerald-400/80' : 'text-violet-400/70'}`}>
                    {hasVoted ? 'Voted ✓' : 'Vote'}
                  </span>
                </button>

                {isOwner && (
                  <div className="flex gap-2">
                    <button onClick={() => setIsEditing(true)} className="p-2.5 text-slate-500 hover:text-violet-400 hover:bg-violet-500/10 rounded-xl transition-all border border-transparent hover:border-violet-500/20">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button onClick={handleDeleteIdea} className="p-2.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all border border-transparent hover:border-rose-500/20">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Demo Showcases */}
      <div className="bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-slate-800/80 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-fuchsia-500 via-pink-500 to-rose-500" />
        <div className="p-8">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <div className="bg-fuchsia-500/10 p-2.5 rounded-xl border border-fuchsia-500/20">
                <Video className="w-5 h-5 text-fuchsia-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Demo Showcases</h2>
                <p className="text-xs text-slate-500 font-medium">{demos.length} demo{demos.length !== 1 ? 's' : ''} uploaded</p>
              </div>
            </div>
            {isOwner && (
              <button onClick={() => setShowDemoForm(!showDemoForm)}
                className="flex items-center gap-1.5 text-sm font-semibold text-fuchsia-400 bg-fuchsia-500/10 px-4 py-2.5 rounded-xl hover:bg-fuchsia-500/20 transition-all border border-fuchsia-500/20 hover:border-fuchsia-500/40">
                <Plus className="w-4 h-4" /> Add Demo
              </button>
            )}
          </div>

          {showDemoForm && (
            <form onSubmit={handleUploadDemo} className="mb-6 p-5 bg-slate-950/50 rounded-2xl border border-fuchsia-500/20 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="text" placeholder="Demo Title" value={demoTitle} onChange={e => setDemoTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-800 focus:border-fuchsia-500 outline-none bg-slate-950/50 text-slate-100 placeholder-slate-600 text-sm" required />
                <input type="url" placeholder="Video URL (YouTube, Vimeo…)" value={demoUrl} onChange={e => setDemoUrl(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-800 focus:border-fuchsia-500 outline-none bg-slate-950/50 text-slate-100 placeholder-slate-600 text-sm" required />
              </div>
              <textarea placeholder="Demo Description" value={demoDesc} onChange={e => setDemoDesc(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-800 focus:border-fuchsia-500 outline-none bg-slate-950/50 text-slate-100 placeholder-slate-600 text-sm resize-none" rows="2" />
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowDemoForm(false)} className="px-4 py-2 text-slate-400 hover:text-white rounded-xl transition text-sm font-medium">Cancel</button>
                <button type="submit" className="bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white px-6 py-2 rounded-xl font-semibold hover:from-fuchsia-500 hover:to-pink-500 transition-all text-sm">Upload</button>
              </div>
            </form>
          )}

          {demos.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-slate-800 rounded-2xl">
              <Video className="w-10 h-10 mx-auto mb-3 text-slate-700" />
              <p className="font-semibold text-slate-400 text-sm">No demos uploaded yet</p>
              <p className="text-slate-600 text-xs mt-1">Add a video link to showcase your working project</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {demos.map(demo => (
                <div key={demo.id} className="bg-slate-950/60 p-5 rounded-2xl border border-slate-800 hover:border-fuchsia-500/30 transition-all group space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-white text-base group-hover:text-fuchsia-300 transition-colors">{demo.title}</h3>
                    <a href={demo.videoUrl} target="_blank" rel="noopener noreferrer"
                      className="flex-shrink-0 bg-fuchsia-500/10 hover:bg-fuchsia-500/20 border border-fuchsia-500/20 p-1.5 rounded-lg transition-all">
                      <ExternalLink className="w-3.5 h-3.5 text-fuchsia-400" />
                    </a>
                  </div>
                  {demo.description && <p className="text-xs text-slate-400 line-clamp-2">{demo.description}</p>}
                  <a href={demo.videoUrl} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-fuchsia-400 font-semibold text-xs hover:text-fuchsia-300 transition">
                    Watch Demo →
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Team Section */}
      <div className="bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-slate-800/80 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-cyan-500 via-teal-500 to-emerald-500" />
        <div className="p-8">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <div className="bg-cyan-500/10 p-2.5 rounded-xl border border-cyan-500/20">
                <Users className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Collaboration Team</h2>
                <p className="text-xs text-slate-500 font-medium">
                  {team ? `${memberCount} / ${team.maxMembers} members` : 'No team yet'}
                </p>
              </div>
            </div>
            {!team && isOwner && (
              <button onClick={() => setShowTeamForm(!showTeamForm)}
                className="flex items-center gap-1.5 text-sm font-semibold text-cyan-400 bg-cyan-500/10 px-4 py-2.5 rounded-xl hover:bg-cyan-500/20 transition-all border border-cyan-500/20 hover:border-cyan-500/40">
                <Plus className="w-4 h-4" /> Create Team
              </button>
            )}
          </div>

          {showTeamForm && (
            <form onSubmit={handleCreateTeam} className="mb-6 p-5 bg-slate-950/50 rounded-2xl border border-cyan-500/20 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-xs font-bold text-cyan-400 uppercase tracking-wider">Team Name</label>
                  <input type="text" placeholder="e.g. Innovation Squad" value={teamName} onChange={e => setTeamName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-800 focus:border-cyan-500 outline-none bg-slate-950/50 text-slate-100 placeholder-slate-600 text-sm" required />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-cyan-400 uppercase tracking-wider">Max Members</label>
                  <input type="number" value={maxMembers} onChange={e => setMaxMembers(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-800 focus:border-cyan-500 outline-none bg-slate-950/50 text-slate-100 text-sm" required min="1" />
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowTeamForm(false)} className="px-4 py-2 text-slate-400 hover:text-white rounded-xl transition text-sm font-medium">Cancel</button>
                <button type="submit" className="bg-gradient-to-r from-cyan-600 to-teal-600 text-white px-6 py-2 rounded-xl font-semibold hover:from-cyan-500 hover:to-teal-500 transition-all text-sm">Create Team</button>
              </div>
            </form>
          )}

          {team ? (
            <div className="space-y-5">
              {/* Team Header */}
              <div className="flex justify-between items-center bg-slate-950/60 p-5 rounded-2xl border border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="bg-amber-500/10 p-2 rounded-xl border border-amber-500/20">
                    <Crown className="w-5 h-5 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold text-white">{team.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden w-24">
                        <div className="h-full bg-gradient-to-r from-cyan-500 to-teal-500 rounded-full transition-all"
                           style={{ width: `${Math.round((memberCount / team.maxMembers) * 100)}%` }} />
                      </div>
                      <span className="text-xs text-slate-400 font-semibold">{memberCount}/{team.maxMembers}</span>
                    </div>
                  </div>
                </div>
                {isMember ? (
                  <button onClick={handleLeaveTeam} className="flex items-center gap-2 bg-rose-500/10 text-rose-400 px-4 py-2.5 rounded-xl font-semibold hover:bg-rose-500/20 transition-all border border-rose-500/20 text-sm">
                    <UserMinus className="w-4 h-4" /> Leave
                  </button>
                ) : memberCount < team.maxMembers ? (
                  <button onClick={() => setShowJoinForm(team.id)} className="flex items-center gap-2 bg-gradient-to-r from-cyan-600 to-teal-600 text-white px-4 py-2.5 rounded-xl font-semibold hover:from-cyan-500 hover:to-teal-500 transition-all text-sm shadow-lg shadow-cyan-950/30">
                    <UserPlus className="w-4 h-4" /> Join Team
                  </button>
                ) : (
                  <span className="text-xs font-semibold text-slate-500 bg-slate-800/50 px-4 py-2.5 rounded-xl border border-slate-700/50">Team Full</span>
                )}
              </div>

              {showJoinForm === team.id && (
                <form onSubmit={handleJoinTeam} className="p-5 bg-slate-950/50 rounded-2xl border border-cyan-500/20 space-y-3">
                  <h4 className="font-bold text-cyan-300 text-sm">What's your role on this project?</h4>
                  <div className="flex gap-3">
                    <input type="text" placeholder="e.g. Frontend Engineer, Designer, PM" value={memberRole} onChange={e => setMemberRole(e.target.value)}
                      className="flex-grow px-4 py-2.5 rounded-xl border border-slate-800 focus:border-cyan-500 outline-none bg-slate-950/50 text-slate-100 placeholder-slate-600 text-sm" required />
                    <button type="submit" className="bg-gradient-to-r from-cyan-600 to-teal-600 text-white px-5 py-2.5 rounded-xl font-semibold hover:from-cyan-500 hover:to-teal-500 transition-all text-sm">Confirm</button>
                  </div>
                </form>
              )}

              {(team.members || []).length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed border-slate-800 rounded-2xl">
                  <Users className="w-8 h-8 mx-auto mb-2 text-slate-700" />
                  <p className="text-slate-500 text-sm">No members yet. Be the first to join!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {(team.members || []).map(member => (
                    <div key={member.id} className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 hover:border-cyan-500/30 transition-all group flex items-center gap-3">
                      <div className="bg-cyan-500/10 p-2 rounded-lg border border-cyan-500/20 flex-shrink-0">
                        <CheckCircle className="w-4 h-4 text-cyan-400" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-white text-sm truncate">@{member.userName}</p>
                        <p className="text-xs text-slate-500 font-medium capitalize truncate">{member.role}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12 border-2 border-dashed border-slate-800 rounded-2xl">
              <Users className="w-10 h-10 mx-auto mb-3 text-slate-700" />
              <p className="font-semibold text-slate-400 text-sm">No collaboration team yet</p>
              <p className="text-slate-600 text-xs mt-1">{isOwner ? 'Click "Create Team" to get started!' : 'The author hasn\'t created a team yet.'}</p>
            </div>
          )}
        </div>
      </div>

      {/* Discussion & Collaborator Thread */}
      <DiscussionSection ideaId={id} currentUser={user} />
    </div>
  );
};

// --- Custom component for database comments ---
const DiscussionSection = ({ ideaId, currentUser }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loadingComments, setLoadingComments] = useState(false);

  const fetchComments = async () => {
    setLoadingComments(true);
    try {
      const res = await api.get(`/ideas/${ideaId}/comments`);
      setComments(res.data || []);
    } catch (err) {
      console.error("Failed to load comments:", err);
    } finally {
      setLoadingComments(false);
    }
  };

  useEffect(() => {
    if (ideaId) {
      fetchComments();
    }
  }, [ideaId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newComment.trim() === '') return;

    try {
      await api.post(`/ideas/${ideaId}/comments`, { text: newComment.trim() });
      setNewComment('');
      toast.success('Comment posted! 💬');
      fetchComments();
    } catch (err) {
      toast.error('Failed to post comment');
      console.error(err);
    }
  };

  const handleDelete = async (commentId) => {
    if (!window.confirm('Delete comment?')) return;
    try {
      await api.delete(`/ideas/comments/${commentId}`);
      toast.success('Comment deleted.');
      fetchComments();
    } catch (err) {
      toast.error('Failed to delete comment');
      console.error(err);
    }
  };

  // Helper to format date
  const formatTime = (createdAtField) => {
    if (!createdAtField) return 'Just now';
    
    // Parse time
    const parsedDate = new Date(createdAtField);
    const diffMs = Date.now() - parsedDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return parsedDate.toLocaleDateString();
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-slate-800/80 shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500" />
      <div className="p-8">
        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
          <span className="bg-violet-500/10 p-2.5 rounded-xl border border-violet-500/20 text-violet-400">
            💬
          </span>
          Discussion Thread ({comments.length})
        </h2>

        {/* Input box */}
        <form onSubmit={handleSubmit} className="flex gap-3 items-start mb-8">
          <div className="bg-gradient-to-br from-violet-500 to-fuchsia-500 w-9 h-9 rounded-full flex items-center justify-center text-white font-extrabold text-xs flex-shrink-0 uppercase shadow-md shadow-violet-950/20">
            {currentUser?.username?.substring(0, 2) || 'U'}
          </div>
          <div className="flex-grow space-y-2.5">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Join the discussion... share feedback or request to join team!"
              rows="2"
              className="w-full px-4 py-3 rounded-2xl border border-slate-800 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none bg-slate-950/50 text-slate-100 placeholder-slate-600 text-sm resize-none"
              required
            />
            <div className="flex justify-end">
              <button 
                type="submit" 
                className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold py-2 px-5 rounded-xl shadow-lg shadow-violet-950/20 hover:scale-[1.01] active:scale-[0.99] transition-all text-xs"
              >
                Post Comment
              </button>
            </div>
          </div>
        </form>

        {/* List of comments */}
        <div className="space-y-4">
          {loadingComments && comments.length === 0 ? (
            <div className="text-center py-6 text-slate-500 text-xs font-semibold">
              Loading comments thread...
            </div>
          ) : comments.length === 0 ? (
            <p className="text-center text-slate-500 text-sm py-6">No discussions yet. Pitch feedback to get started!</p>
          ) : (
            comments.map((comment) => {
              const isCommentOwner = currentUser?.username === comment.userName;
              return (
                <div key={comment.id} className="flex gap-3 items-start bg-slate-950/40 p-4 rounded-2xl border border-slate-850 hover:border-slate-800 transition">
                  <div className="bg-slate-800 w-8 h-8 rounded-full flex items-center justify-center text-slate-300 font-extrabold text-xs flex-shrink-0 uppercase">
                    {comment.userName ? comment.userName.substring(0, 2) : 'AN'}
                  </div>
                  <div className="flex-grow space-y-1 min-w-0">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-200">@{comment.userName}</span>
                        {comment.userName === currentUser?.username && (
                          <span className="text-[8px] font-extrabold bg-violet-500/10 text-violet-400 border border-violet-500/30 px-1 py-0.5 rounded">You</span>
                        )}
                        <span className="text-[10px] text-slate-500 font-medium">{formatTime(comment.createdAt)}</span>
                      </div>
                      {isCommentOwner && (
                        <button 
                          onClick={() => handleDelete(comment.id)} 
                          className="text-slate-600 hover:text-rose-400 p-1 rounded hover:bg-rose-500/5 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <p className="text-slate-300 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap">{comment.text}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default IdeaDetail;


