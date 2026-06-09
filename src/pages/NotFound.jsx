import React from 'react';
import { Link } from 'react-router-dom';
import { Ghost, Home, ArrowLeft } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="relative min-h-[75vh] flex items-center justify-center px-4 overflow-hidden">
      {/* Background glowing decorations */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-md bg-slate-900/60 backdrop-blur-xl rounded-3xl shadow-2xl p-8 sm:p-10 border border-slate-800/80 text-center relative overflow-hidden">
        {/* Top colorful gradient accent border */}
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-rose-500 via-violet-500 to-indigo-500"></div>

        <div className="bg-rose-500/10 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 text-rose-400 border border-rose-500/20 shadow-inner">
          <Ghost className="w-10 h-10 animate-bounce" />
        </div>

        <h1 className="text-7xl font-black bg-gradient-to-r from-rose-400 via-fuchsia-400 to-violet-400 bg-clip-text text-transparent tracking-tight">
          404
        </h1>
        <h2 className="text-xl font-extrabold text-white mt-4">Idea Lost in Space!</h2>
        <p className="text-slate-400 mt-2 text-sm leading-relaxed">
          The sprint page you are looking for has either been moved, deleted, or was never pitched in the first place.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <button 
            onClick={() => window.history.back()}
            className="flex items-center justify-center gap-2 bg-slate-950/80 hover:bg-slate-950 text-slate-300 hover:text-white px-5 py-3 rounded-xl font-semibold text-sm border border-slate-800 hover:border-slate-700 transition-all duration-200"
          >
            <ArrowLeft className="w-4 h-4" /> Go Back
          </button>
          
          <Link 
            to="/" 
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white px-6 py-3 rounded-xl font-semibold text-sm shadow-lg shadow-violet-950/20 hover:scale-[1.01] active:scale-[0.99] transition-all duration-200"
          >
            <Home className="w-4 h-4" /> Return Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
