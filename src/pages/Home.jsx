import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { 
  Plus, Search, ChevronRight, Filter, SortAsc, Sparkles, Zap, X, 
  Lightbulb, Users, BarChart2, Brain, Cpu, Layers, Leaf, DollarSign, 
  Compass, Calendar, ShieldCheck
} from 'lucide-react';

const Home = () => {
  const [ideas, setIdeas] = useState([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);
  const [teamsCount, setTeamsCount] = useState(0);

  const [search, setSearch] = useState('');
  const [tag, setTag] = useState('');
  const [sortField, setSortField] = useState('createdAt');
  const [sortDir, setSortDir] = useState('desc');

  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newTags, setNewTags] = useState('');

  // Popular pre-defined tags for the quick-filter pill bar
  const categories = [
    { name: 'All', icon: Compass, value: '' },
    { name: 'AI & ML', icon: Brain, value: 'AI' },
    { name: 'SaaS', icon: Layers, value: 'SaaS' },
    { name: 'Blockchain', icon: Cpu, value: 'Web3' },
    { name: 'Fintech', icon: DollarSign, value: 'Fintech' },
    { name: 'Sustainability', icon: Leaf, value: 'GreenTech' }
  ];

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

  const fetchIdeas = async (page = 0) => {
    try {
      setLoading(true);
      const params = {
        page: page,
        size: 9,
        sort: `${sortField},${sortDir}`,
      };
      if (search.trim()) params.search = search.trim();
      if (tag.trim()) params.tag = tag.trim();

      const res = await api.get('/ideas', { params });
      
      if (res.data && res.data.content) {
        setIdeas(res.data.content);
        setTotalPages(res.data.totalPages);
        setCurrentPage(res.data.number);
        setTotalElements(res.data.totalElements || res.data.content.length);

        // Fetch all ideas (large size) to accurately count teams
        try {
          const allRes = await api.get('/ideas', { params: { page: 0, size: 1000, sort: 'createdAt,desc' } });
          const allIdeas = allRes.data?.content || [];
          setTeamsCount(allIdeas.filter(i => i.teamId !== null && i.teamId !== undefined).length);
        } catch {
          // fallback: count from current page only
          setTeamsCount(res.data.content.filter(i => i.teamId !== null && i.teamId !== undefined).length);
        }
      } else {
        setIdeas([]);
        setTotalPages(0);
        setCurrentPage(0);
        setTotalElements(0);
        setTeamsCount(0);
      }
    } catch (err) {
      console.error('Error fetching ideas:', err);
      toast.error('Failed to load innovations feed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIdeas(0);
  }, [search, tag, sortField, sortDir]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const tagsArray = newTags
        .split(',')
        .map(t => t.trim())
        .filter(t => t.length > 0);

      await api.post('/ideas', { 
        title: newTitle, 
        description: newDesc,
        tags: tagsArray
      });
      
      setNewTitle('');
      setNewDesc('');
      setNewTags('');
      setShowCreate(false);
      toast.success('Idea created and published successfully!');
      fetchIdeas(0);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create idea');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Card gradient accents based on index
  const cardAccents = [
    'from-teal-500 to-emerald-500',
    'from-violet-500 to-indigo-500',
    'from-fuchsia-500 to-pink-500',
    'from-amber-500 to-orange-500',
    'from-cyan-500 to-blue-500',
    'from-rose-500 to-red-500',
  ];

  return (
    <div className="space-y-10 pb-16">
      
      {/* Hero Banner Section */}
      <div className="relative overflow-hidden bg-slate-900/40 backdrop-blur-xl p-8 sm:p-12 rounded-3xl border border-slate-800/80 shadow-2xl shadow-slate-950/70">
        {/* Modern glowing background blobs */}
        <div className="absolute top-[-25%] right-[-10%] w-96 h-96 bg-teal-500/10 rounded-full blur-[110px] pointer-events-none"></div>
        <div className="absolute bottom-[-20%] left-[-10%] w-96 h-96 bg-violet-600/10 rounded-full blur-[110px] pointer-events-none"></div>
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-teal-400 via-emerald-400 to-violet-500"></div>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          {/* Left Hero Content */}
          <div className="lg:col-span-7 text-center lg:text-left space-y-5">
            <div className="inline-flex items-center space-x-2 bg-teal-500/10 px-3.5 py-1 rounded-full border border-teal-500/20">
              <Sparkles className="w-4 h-4 text-teal-400 animate-pulse" />
              <span className="text-xs font-bold text-teal-400 uppercase tracking-widest">IdeaSprint Workspace</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight leading-tight">
              Where Bold Ideas Find <br />
              <span className="bg-gradient-to-r from-teal-400 via-emerald-400 to-amber-300 bg-clip-text text-transparent">
                Their Winning Teams
              </span>
            </h1>
            <p className="text-slate-400 text-sm sm:text-base font-semibold leading-relaxed max-w-lg mx-auto lg:mx-0">
              Submit your breakthrough proposal, gather top talent, and secure votes to lead the sprint leaderboard.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-center lg:justify-start">
              <button 
                onClick={() => setShowCreate(true)}
                className="group bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 px-6 py-3.5 rounded-2xl font-bold shadow-lg shadow-teal-500/20 hover:shadow-teal-400/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 flex items-center justify-center space-x-2 cursor-pointer"
              >
                <Plus className="w-4.5 h-4.5 transition-transform group-hover:rotate-90 duration-300" />
                <span>Publish New Idea</span>
              </button>
              <Link 
                to="/leaderboard"
                className="px-6 py-3.5 rounded-2xl bg-slate-950/80 hover:bg-slate-950 text-slate-200 hover:text-white font-bold text-sm border border-slate-800 hover:border-slate-700 transition-all flex items-center justify-center gap-1.5"
              >
                <span>View Leaderboard</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right Hero Visual Graphic */}
          <div className="lg:col-span-5 w-full flex justify-center items-center">
            <div className="relative group/image max-w-sm lg:max-w-full">
              {/* Outer soft glowing card border */}
              <div className="absolute -inset-1.5 bg-gradient-to-r from-teal-500 to-violet-600 rounded-3xl blur opacity-25 group-hover/image:opacity-40 transition duration-1000 group-hover/image:duration-200"></div>
              
              <div className="relative bg-slate-950 p-1.5 rounded-3xl border border-slate-800/80 overflow-hidden shadow-2xl">
                <img 
                  src="/tech_innovation_banner.png" 
                  alt="Tech Innovation Banner" 
                  className="rounded-2xl w-full object-cover object-center max-h-[220px] transition-transform duration-700 hover:scale-105"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Platform Dashboard Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-slate-900/30 backdrop-blur-md p-6 rounded-2xl border border-slate-800/80 flex items-center space-x-4 shadow-lg shadow-slate-950/20">
          <div className="bg-teal-500/10 p-3.5 rounded-xl border border-teal-500/20">
            <Lightbulb className="w-6 h-6 text-teal-400" />
          </div>
          <div>
            <div className="text-2xl font-black text-white">{loading ? '...' : totalElements}</div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Innovations</div>
          </div>
        </div>

        <div className="bg-slate-900/30 backdrop-blur-md p-6 rounded-2xl border border-slate-800/80 flex items-center space-x-4 shadow-lg shadow-slate-950/20">
          <div className="bg-violet-500/10 p-3.5 rounded-xl border border-violet-500/20">
            <Users className="w-6 h-6 text-violet-400" />
          </div>
          <div>
            <div className="text-2xl font-black text-white">
              {loading ? '...' : teamsCount}
            </div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Teams</div>
          </div>
        </div>

        <div className="bg-slate-900/30 backdrop-blur-md p-6 rounded-2xl border border-slate-800/80 flex items-center space-x-4 shadow-lg shadow-slate-950/20">
          <div className="bg-amber-500/10 p-3.5 rounded-xl border border-amber-500/20">
            <BarChart2 className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <div className="text-2xl font-black text-white">Live</div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Voting System Status</div>
          </div>
        </div>
      </div>

      {/* New Idea Create Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-800 max-w-lg w-full rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in fade-in zoom-in duration-200">
            <div className="absolute top-0 left-0 w-full h-[4px] bg-gradient-to-r from-teal-500 to-emerald-500"></div>
            
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
                <Zap className="w-6 h-6 text-teal-400" /> Post a New Idea
              </h2>
              <button 
                onClick={() => setShowCreate(false)}
                className="text-slate-400 hover:text-white transition p-1.5 rounded-xl hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-5">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Idea Title</label>
                <input 
                  type="text" placeholder="e.g. AI-Powered Code Assistant" required
                  value={newTitle} onChange={e => setNewTitle(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-800 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10 transition-all outline-none bg-slate-950/50 text-slate-100 placeholder-slate-600 text-sm font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Description</label>
                <textarea 
                  placeholder="Explain the problem you are solving, the technical approach, and user benefit..." required rows="4"
                  value={newDesc} onChange={e => setNewDesc(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-800 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10 transition-all outline-none bg-slate-950/50 text-slate-100 placeholder-slate-600 text-sm font-medium resize-none"
                ></textarea>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Tags (comma-separated)</label>
                <input 
                  type="text" placeholder="AI, SaaS, Web3, GreenTech" 
                  value={newTags} onChange={e => setNewTags(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-800 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10 transition-all outline-none bg-slate-950/50 text-slate-100 placeholder-slate-600 text-sm font-medium"
                />
                <p className="text-[10px] text-slate-500">Tags help other developers filter and join your team easily.</p>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-800/80">
                <button 
                  type="button" 
                  onClick={() => setShowCreate(false)} 
                  className="px-5 py-2.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition font-semibold text-sm"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-teal-500/10 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 text-sm cursor-pointer"
                >
                  Publish Idea
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Filter, Search & Sorting Bar */}
      <div className="space-y-4">
        
        {/* Quick-Filter Pills Slider */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-2 whitespace-nowrap">Popular:</span>
          <div className="flex space-x-2">
            {categories.map((cat, i) => {
              const Icon = cat.icon;
              const isActive = tag === cat.value;
              return (
                <button
                  key={i}
                  onClick={() => setTag(cat.value)}
                  className={`flex items-center space-x-1.5 px-4.5 py-2 rounded-full border text-xs font-semibold cursor-pointer transition-all duration-200 whitespace-nowrap ${
                    isActive 
                      ? 'bg-teal-500 text-slate-950 border-teal-500 shadow-md shadow-teal-500/10 scale-102' 
                      : 'bg-slate-900/60 text-slate-400 border-slate-800/80 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative md:col-span-2">
            <Search className="absolute left-4 top-3.5 w-5 h-5 text-slate-500" />
            <input 
              type="text" placeholder="Search proposals by title or keywords..."
              value={search} onChange={e => setSearch(e.target.value)}
              className="w-full pl-12 pr-10 py-3.5 rounded-2xl border border-slate-800/80 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10 transition-all outline-none bg-slate-900/40 backdrop-blur-md text-slate-100 placeholder-slate-500 text-sm font-medium"
            />
            {search && (
              <button 
                onClick={() => setSearch('')}
                className="absolute right-4 top-4 text-slate-500 hover:text-slate-300 transition"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          
          <div className="relative">
            <SortAsc className="absolute left-4 top-3.5 w-5 h-5 text-slate-500 pointer-events-none" />
            <select 
              value={`${sortField},${sortDir}`} 
              onChange={e => {
                const [field, dir] = e.target.value.split(',');
                setSortField(field);
                setSortDir(dir);
              }}
              className="w-full pl-12 pr-10 py-3.5 rounded-2xl border border-slate-800/80 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10 transition-all outline-none bg-slate-900/40 backdrop-blur-md text-slate-100 appearance-none font-semibold text-sm cursor-pointer"
            >
              <option value="createdAt,desc">🆕 Newest First</option>
              <option value="createdAt,asc">⏳ Oldest First</option>
              <option value="title,asc">🔤 Title A-Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* Ideas Feed */}
      {loading ? (
        // Premium Skeleton Loader
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(n => (
            <div key={n} className="bg-slate-900/30 p-6 rounded-3xl border border-slate-850 h-64 flex flex-col justify-between animate-pulse">
              <div className="space-y-3">
                <div className="h-5 bg-slate-800 rounded-lg w-3/4"></div>
                <div className="space-y-2">
                  <div className="h-3.5 bg-slate-800/60 rounded w-full"></div>
                  <div className="h-3.5 bg-slate-800/60 rounded w-5/6"></div>
                  <div className="h-3.5 bg-slate-800/60 rounded w-4/6"></div>
                </div>
              </div>
              <div className="space-y-3 pt-4 border-t border-slate-850">
                <div className="flex gap-2">
                  <div className="h-5 bg-slate-800 rounded-full w-12"></div>
                  <div className="h-5 bg-slate-800 rounded-full w-16"></div>
                </div>
                <div className="flex justify-between items-center">
                  <div className="h-4 bg-slate-800 rounded w-20"></div>
                  <div className="h-4 bg-slate-800 rounded w-4"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ideas.map((idea, idx) => {
              const hasTeam = idea.teamId !== null && idea.teamId !== undefined;
              return (
                <Link key={idea.id} to={`/idea/${idea.id}`} className="block group card-enter">
                  <div className="bg-slate-900/40 backdrop-blur-xl p-6.5 rounded-3xl border border-slate-800/80 hover:border-slate-700/80 hover:bg-slate-900/60 transition-all duration-300 h-full flex flex-col justify-between relative overflow-hidden hover:shadow-2xl hover:shadow-teal-950/20 hover:-translate-y-1">
                    
                    {/* Dynamic color accent bar on hover */}
                    <div className={`absolute top-0 left-0 w-full h-[4px] bg-gradient-to-r ${cardAccents[idx % cardAccents.length]} opacity-70 group-hover:opacity-100 transition-opacity duration-300`}></div>
                    
                    <div className="space-y-4">
                      {/* Badge / Info Row */}
                      <div className="flex items-center justify-between">
                        <span className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                          hasTeam 
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                            : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        }`}>
                          {hasTeam ? (
                            <>
                              <ShieldCheck className="w-3 h-3 mr-0.5" />
                              <span>Team Formed</span>
                            </>
                          ) : (
                            <>
                              <Users className="w-3 h-3 mr-0.5" />
                              <span>Hiring Members</span>
                            </>
                          )}
                        </span>
                        
                        <span className="text-[11px] text-slate-500 font-semibold flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDate(idea.createdAt)}
                        </span>
                      </div>

                      {/* Header and Description */}
                      <div className="space-y-2">
                        <h3 className="text-lg font-bold text-white group-hover:text-teal-300 transition-colors duration-300 line-clamp-1">
                          {idea.title}
                        </h3>
                        <p className="text-slate-400 text-sm line-clamp-4 leading-relaxed font-medium">
                          {idea.description}
                        </p>
                      </div>
                    </div>

                    {/* Footer Row */}
                    <div className="mt-6 pt-4 border-t border-slate-800/80">
                      {idea.tags && idea.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {idea.tags.map((t, tidx) => (
                            <span 
                              key={tidx} 
                              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-md border transition ${getTagBadgeStyles(t)}`}
                            >
                              #{t}
                            </span>
                          ))}
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between text-xs font-bold text-teal-400 group-hover:text-teal-300 transition-colors">
                        <span>Explore Proposal</span>
                        <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1.5 transition-transform duration-300" />
                      </div>
                    </div>

                  </div>
                </Link>
              );
            })}
          </div>

          {/* Empty State */}
          {ideas.length === 0 && (
            <div className="text-center py-20 text-slate-400 bg-slate-900/20 rounded-3xl border border-dashed border-slate-800 max-w-xl mx-auto">
              <Sparkles className="w-12 h-12 mx-auto mb-4 text-slate-600" />
              <h3 className="text-lg font-extrabold text-slate-200">No Proposals Found</h3>
              <p className="text-sm text-slate-500 mt-1.5 max-w-xs mx-auto">
                Try selecting another category or publish a brand new idea to get started.
              </p>
            </div>
          )}

          {/* Premium Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center space-x-3 pt-6">
              <button 
                onClick={() => fetchIdeas(currentPage - 1)}
                disabled={currentPage === 0}
                className="px-4.5 py-2 rounded-xl border border-slate-850 bg-slate-900/60 hover:bg-slate-800/60 hover:text-white transition-all text-xs disabled:opacity-30 disabled:cursor-not-allowed font-bold text-slate-300"
              >
                Previous
              </button>
              
              <div className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-900/60 rounded-xl border border-slate-850">
                <span className="text-xs font-bold text-teal-400">{currentPage + 1}</span>
                <span className="text-xs text-slate-500">/</span>
                <span className="text-xs font-bold text-slate-400">{totalPages}</span>
              </div>

              <button 
                onClick={() => fetchIdeas(currentPage + 1)}
                disabled={currentPage === totalPages - 1}
                className="px-4.5 py-2 rounded-xl border border-slate-850 bg-slate-900/60 hover:bg-slate-800/60 hover:text-white transition-all text-xs disabled:opacity-30 disabled:cursor-not-allowed font-bold text-slate-300"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Home;
