function NavBar({ view, onNavigate, onLogout, isGuest }) {
  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">

        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-black text-lg shadow-md">
            W
          </div>
          <span className="font-black text-slate-800 text-xl tracking-tight hidden sm:block">
            Fin<span className="text-indigo-600">Shots</span>
          </span>
        </div>

        <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
          <button 
            onClick={() => onNavigate('Hub')}
            className={`px-4 py-1.5 rounded-lg font-bold text-sm transition-all ${view === 'Hub' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'}`}
          >
            🏠 Hub
          </button>
          <button 
            onClick={() => onNavigate('Dashboard')}
            className={`px-4 py-1.5 rounded-lg font-bold text-sm transition-all ${view === 'Dashboard' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'}`}
          >
            📊 Snapshots
          </button>
          <button 
            onClick={() => onNavigate('History')}
            className={`px-4 py-1.5 rounded-lg font-bold text-sm transition-all ${view === 'History' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'}`}
          >
            📚 Ledger
          </button>
          <button 
            onClick={() => onNavigate('Welcome')}
            className={`px-4 py-1.5 rounded-lg font-bold text-sm transition-all ${view === 'Welcome' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'}`}
          >
            💡 Tour
          </button>

          <div className="w-px bg-slate-300 mx-1"></div>
          <button 
            onClick={onLogout}
            className="px-4 py-1.5 rounded-lg font-bold text-sm text-slate-500 hover:text-red-600 hover:bg-red-50 transition-all"
          >
            🚪 {isGuest ? 'Exit guest' : 'Logout'}
          </button>
        </div>
      </div>
    </nav>
  );
}

export default NavBar;
