/** Asks about accounts whose balance hasn't changed since January. */
function AuditModal({ accounts, onBack, onAccept }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white max-w-md w-full rounded-3xl shadow-2xl p-8">
        <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center text-2xl mb-4">⚠️</div>
        <h3 className="text-2xl font-black text-slate-800 mb-2">Unverified Accounts</h3>
        <p className="text-slate-500 mb-6">
          The following accounts have the exact same balance as January 1st. Did you forget to update them for December 31st?
        </p>

        <ul className="bg-slate-50 border border-slate-100 rounded-xl p-4 mb-8 max-h-40 overflow-y-auto space-y-2">
          {accounts.map((item, idx) => (
            <li key={idx} className="flex justify-between items-center text-sm">
              <span className="font-bold text-slate-700">{item.name}</span>
              <span className="text-slate-400 font-mono">${(item.balance || 0).toLocaleString()}</span>
            </li>
          ))}
        </ul>

        <div className="flex gap-3">
          <button onClick={onBack} className="flex-1 py-3 font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors">
            Go Back & Fix
          </button>
          <button onClick={onAccept} className="flex-1 py-3 font-bold text-white bg-amber-500 hover:bg-amber-600 rounded-xl shadow-md transition-colors">
            Accept As-Is
          </button>
        </div>
      </div>
    </div>
  );
}

export default AuditModal;
