import { useState } from 'react';
import ExecutionScorecard from '../components/ExecutionScorecard';
import HistoryTable from '../components/HistoryTable';
import VarianceReport from '../components/VarianceReport';

function HistoryScreen({ snapshots }) {
  const [ledgerView, setLedgerView] = useState('yoy'); // 'yoy' or 'variance'

  return (
    <div className="animate-fade-in pb-12">

      {/* The Ledger Toggle Switch */}
      <div className="flex justify-center mb-8">
        <div className="bg-slate-200/60 p-1.5 rounded-xl flex gap-1 shadow-inner border border-slate-200/80">
          <button 
            onClick={() => setLedgerView('yoy')}
            className={`px-6 py-2 rounded-lg font-bold text-sm transition-all ${ledgerView === 'yoy' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            📈 Year-over-Year History
          </button>
          <button 
            onClick={() => setLedgerView('variance')}
            className={`px-6 py-2 rounded-lg font-bold text-sm transition-all ${ledgerView === 'variance' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            ⚖️ Variance Report
          </button>
        </div>
      </div>

      {/* Render the selected view */}
      {ledgerView === 'yoy' ? (
        <div className="animate-fade-in">
          <ExecutionScorecard snapshots={snapshots} />
          <HistoryTable snapshots={snapshots} />
        </div>
      ) : (
        <VarianceReport snapshots={snapshots} />
      )}

    </div>
  );
}

export default HistoryScreen;
