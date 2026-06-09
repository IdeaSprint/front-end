import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { 
  LogIn, KeyRound, User, Eye, EyeOff, Sparkles, 
  Lightbulb, Users, ShieldCheck, Flame, ArrowUpRight
} from 'lucide-react';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/auth/login', { username, password });
      login(res.data.token);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  // Forgot password (login with email) handler
  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!forgotEmail.toLowerCase().endsWith('@zapcg.com')) {
      setError('Passwordless email login is restricted to the @zapcg.com domain.');
      setLoading(false);
      return;
    }

    try {
      // Backend endpoint that issues a token based on email only
      const res = await api.post('/auth/login-email', { email: forgotEmail });
      // Log the user in using the received token
      login(res.data.token);
      navigate('/');
      setShowForgot(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to login with that email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[82vh] flex items-center justify-center px-4 py-8">
      {/* Background Decorative Glows */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-teal-600/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-80 h-80 bg-violet-600/10 rounded-full blur-3xl pointer-events-none"></div>
      
      {/* Split Panel Container */}
      <div className="w-full max-w-5xl bg-slate-950/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-slate-800/60 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[580px]">
        
        {/* Left Side: Visual Branding Panel (7 cols) - Manager Pleasing Side */}
        <div className="hidden lg:col-span-7 bg-gradient-to-br from-slate-900 via-slate-950 to-teal-950 p-10 lg:flex flex-col justify-between relative border-r border-slate-800/60">
          
          {/* Subtle decoration vector grid overlay */}
          <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>
          
          <div className="absolute top-[10%] right-[10%] w-64 h-64 bg-teal-500/5 rounded-full blur-[80px] pointer-events-none"></div>

          {/* Header */}
          <div className="flex items-center justify-between relative z-10">
            <span className="text-[10px] font-bold text-teal-400 tracking-widest uppercase flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              IdeaSprint Live Dashboard
            </span>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">v1.2.0</span>
          </div>

          {/* Graphic Showcase Section */}
          <div className="my-auto space-y-6 relative z-10">
            {/* Branding Image */}
            <div className="relative group/brand mb-2">
              <div className="absolute -inset-1 bg-gradient-to-r from-teal-500/30 to-violet-500/30 rounded-2xl blur-sm opacity-60 group-hover/brand:opacity-80 transition duration-500"></div>
              <img 
                src="/login_branding.png" 
                alt="IdeaSprint Collaboration" 
                className="relative rounded-2xl w-full object-cover max-h-[180px] border border-slate-800/60 shadow-xl"
              />
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-black text-white leading-tight tracking-tight">
                Fueling Internal Collaboration
              </h3>
              <p className="text-slate-400 text-sm max-w-sm font-medium">
                Submit ideas, form cross-functional groups, and vote on what gets developed.
              </p>
            </div>

            {/* Simulated Live Innovation Stream Cards */}
            <div className="space-y-3.5">
              
              {/* Card 1: Hot Sprint Pitch */}
              <div className="bg-slate-900/60 backdrop-blur-md p-4.5 rounded-2xl border border-slate-800/80 hover:border-slate-700/60 transition-all flex justify-between items-center group shadow-md shadow-slate-950/20">
                <div className="flex items-center space-x-3.5">
                  <div className="bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/20 text-amber-400">
                    <Flame className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-teal-400 transition-colors">
                      AI Eco-Grid Optimization
                    </div>
                    <div className="text-[10px] text-slate-500 font-semibold mt-0.5">
                      Pitch by @sprint_lead • 45 active votes
                    </div>
                  </div>
                </div>
                <div className="flex items-center text-[10px] font-bold text-slate-400 bg-slate-950/50 px-2.5 py-1 rounded-lg border border-slate-800">
                  Trending <ArrowUpRight className="w-3.5 h-3.5 ml-1 text-teal-400" />
                </div>
              </div>

              {/* Card 2: Hiring Members */}
              <div className="bg-slate-900/60 backdrop-blur-md p-4.5 rounded-2xl border border-slate-800/80 hover:border-slate-700/60 transition-all flex justify-between items-center group shadow-md shadow-slate-950/20">
                <div className="flex items-center space-x-3.5">
                  <div className="bg-teal-500/10 p-2.5 rounded-xl border border-teal-500/20 text-teal-400">
                    <Lightbulb className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-teal-400 transition-colors">
                      Smart Contracts for Renewable Energy
                    </div>
                    <div className="text-[10px] text-slate-500 font-semibold mt-0.5">
                      Recruiting Front-end Devs & Copywriters
                    </div>
                  </div>
                </div>
                <div className="flex items-center text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/15">
                  Hiring
                </div>
              </div>

              {/* Card 3: Team Formed */}
              <div className="bg-slate-900/60 backdrop-blur-md p-4.5 rounded-2xl border border-slate-800/80 hover:border-slate-700/60 transition-all flex justify-between items-center group shadow-md shadow-slate-950/20">
                <div className="flex items-center space-x-3.5">
                  <div className="bg-violet-500/10 p-2.5 rounded-xl border border-violet-500/20 text-violet-400">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-teal-400 transition-colors">
                      SaaS Analytics Platform
                    </div>
                    <div className="text-[10px] text-slate-500 font-semibold mt-0.5">
                      Team locked (5 members) • Demo ready
                    </div>
                  </div>
                </div>
                <div className="flex items-center text-[10px] font-bold text-violet-400 bg-violet-500/10 px-2.5 py-1 rounded-lg border border-violet-500/15">
                  Full Team
                </div>
              </div>

            </div>
          </div>

          {/* Footer Quote */}
          <div className="flex items-start space-x-2.5 relative z-10 pt-4 border-t border-slate-800/40">
            <Sparkles className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
            <p className="text-[11px] text-slate-400 font-medium leading-relaxed max-w-sm">
              "The best way to predict the future is to invent it." 
              <span className="block text-slate-500 font-semibold mt-1">— Alan Kay, Innovation pioneer</span>
            </p>
          </div>

        </div>

        {/* Right Side: Form Panel (5 cols) */}
        <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          
          <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-teal-400 to-emerald-400"></div>

          <div>
            <div className="mb-6 flex justify-center lg:justify-start">
              <div className="bg-teal-500/10 w-12 h-12 rounded-2xl flex items-center justify-center text-teal-400 border border-teal-500/20">
                <LogIn className="w-5 h-5" />
              </div>
            </div>

            <div className="text-center lg:text-left mb-8 space-y-2">
              <h2 className="text-3xl font-extrabold text-white tracking-tight">Welcome Back</h2>
              <p className="text-slate-400 text-sm">Sign in to start pitching and voting on sprint ideas</p>
            </div>
            
            {error && (
              <div className="bg-rose-500/10 text-rose-400 p-4 rounded-xl mb-6 text-sm font-medium border border-rose-500/20">
                {error}
              </div>
            )}
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Username</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
                  <input 
                    type="text" 
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-800 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10 transition-all outline-none bg-slate-950/40 text-slate-100 placeholder-slate-600 text-sm font-medium"
                    placeholder="Enter your username"
                    required 
                  />
                </div>
              </div>
              
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Password</label>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
                  <input 
                    type={showPassword ? "text" : "password"} 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-11 pr-12 py-3 rounded-xl border border-slate-800 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10 transition-all outline-none bg-slate-950/40 text-slate-100 placeholder-slate-600 text-sm font-medium"
                    placeholder="••••••••"
                    required 
                  />
                  <button 
                    type="button" 
                    className="absolute right-3.5 top-3.5 text-slate-500 hover:text-slate-300"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                  </button>
                </div>
              </div>
              
              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-teal-500/10 hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 disabled:opacity-70 mt-2 cursor-pointer text-sm"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <p className="text-center lg:text-left mt-4 text-xs font-semibold">
              <button type="button" onClick={() => setShowForgot(true)} className="text-slate-400 hover:text-teal-400 transition underline">
                Forgot password?
              </button>
            </p>

            {/* Forgot Password Section */}
            {showForgot && (
              <form onSubmit={handleForgotSubmit} className="space-y-4 mt-6 p-4 bg-slate-900/40 rounded-2xl border border-slate-800 animate-in slide-in-from-top-2 duration-200">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
                    <input
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-800 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10 transition-all outline-none bg-slate-950/40 text-slate-100 placeholder-slate-600 text-sm font-medium"
                      placeholder="name@zapcg.com"
                      required
                    />
                  </div>
                </div>
                <div className="flex items-center space-x-2.5">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-grow bg-slate-800 hover:bg-slate-750 text-white font-bold py-2 rounded-xl text-xs transition cursor-pointer"
                  >
                    {loading ? 'Logging in...' : 'Send Magic Link'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForgot(false)}
                    className="px-3.5 py-2 text-slate-400 hover:text-white rounded-xl text-xs font-bold"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>

          <p className="text-center lg:text-left mt-8 text-slate-500 text-xs font-semibold">
            Don't have an account?{' '}
            <Link to="/register" className="text-teal-400 font-bold hover:underline ml-1">
              Create account
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};

export default Login;
