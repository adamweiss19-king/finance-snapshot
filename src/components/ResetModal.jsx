import { useState } from 'react';

function ResetModal({ onCancel, onConfirm }) {
  const [typed, setTyped] = useState('');

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border-t-4 border-red-500">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-4xl">☢️</span>
          <h2 className="text-2xl font-black text-slate-800">Clear All Data</h2>
        </div>
        <p className="text-slate-600 mb-6 font-medium">
          You are about to permanently delete every year you have saved. 
          <strong className="text-red-600 block mt-2">This action cannot be undone.</strong>
        </p>
        <div className="bg-red-50 p-4 rounded-lg border border-red-100 mb-6">
          <label className="text-xs font-bold text-red-800 uppercase tracking-wider mb-2 block">
            Type "DELETE" to confirm
          </label>
          <input aria-label="Type DELETE to confirm" 
            type="text" 
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            className="w-full bg-white border border-red-200 rounded-lg p-3 text-lg font-black text-slate-800 focus:ring-2 focus:ring-red-500 outline-none"
            placeholder="DELETE"
          />
        </div>
        <div className="flex gap-3">
          <button 
            onClick={onCancel} 
            className="flex-1 py-3 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition"
          >
            Cancel
          </button>
          <button 
            onClick={onConfirm} 
            disabled={typed !== "DELETE"}
            className="flex-1 py-3 rounded-xl font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-sm"
          >
            Permanently Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default ResetModal;
