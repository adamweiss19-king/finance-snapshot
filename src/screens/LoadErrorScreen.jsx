function LoadErrorScreen({ onRetry, onLogout }) {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div role="alert" className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm max-w-lg">
        <h2 className="text-2xl font-black text-slate-800 mb-2">Your snapshots didn't load</h2>
        <p className="text-slate-500 mb-8">Nothing has been changed or deleted. Check your connection and try again.</p>
        <div className="flex justify-center gap-3">
          <button onClick={onLogout} className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-3 px-6 rounded-xl transition-colors">Log out</button>
          <button onClick={onRetry} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-xl transition-colors shadow-md">Try again</button>
        </div>
      </div>
    </div>
  );
}

export default LoadErrorScreen;
