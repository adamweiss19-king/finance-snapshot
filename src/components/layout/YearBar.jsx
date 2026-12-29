function SaveStatus({ isDirty, saveState, isLocked, isClosingOut }) {
  let text = 'All changes saved';
  let color = 'text-emerald-300';
  if (saveState === 'saving') [text, color] = ['Saving...', 'text-slate-300'];
  else if (saveState === 'failed') [text, color] = ["Couldn't save. Try again", 'text-red-300'];
  else if (isLocked) return null;
  else if (isClosingOut) [text, color] = ['Closing out', 'text-amber-300'];
  else if (isDirty) [text, color] = ['Unsaved changes', 'text-amber-300'];
  return <span role="status" className={`order-last w-full text-center md:order-none md:w-auto md:ml-auto text-xs font-bold ${color}`}>{text}</span>;
}

function YearBar({
  years, activeYear, isLocked, isClosingOut, isDirty, saveState, canCloseOut,
  onSelectYear, onSave, onStartCloseOut, onUnlock, onNextYear,
}) {
  const nextYear = String(parseInt(activeYear, 10) + 1);

  return (
    <div className={`sticky top-16 z-30 mb-6 px-3 md:px-6 py-2 md:py-4 rounded-b-2xl rounded-tr-2xl flex flex-wrap md:flex-nowrap items-center justify-between gap-2 shadow-xl border transition-colors duration-500 backdrop-blur-md ${isLocked ? 'bg-slate-900/95 border-red-500/50' : 'bg-slate-900/95 border-slate-800'}`}>              

      {/* PILL SELECTOR */}
      <div className="flex items-center bg-slate-800/80 border border-slate-700 rounded-xl p-1 shadow-inner flex-1 md:flex-none min-w-0">
        <span className="px-2 text-lg opacity-80 md:ml-1">📂</span>
        <select
          aria-label="Year"
          value={activeYear}
          disabled={saveState === 'saving'}
          onChange={(e) => onSelectYear(e.target.value)}
          className="bg-transparent border-none py-1.5 pr-6 pl-2 text-sm font-bold text-white focus:ring-0 cursor-pointer outline-none truncate min-w-0"
        >
          {Object.keys(years).sort().reverse().map(year => (
            <option key={year} value={year} className="bg-slate-800 text-white">
              {years[year].status === 'closed' ? '🔒' : '📝'} {year} Snapshot
            </option>
          ))}
        </select>

        <div className="flex items-center border-l border-slate-700 pl-2 ml-1 gap-1 shrink-0">
          <span className={`hidden sm:inline-block px-2 py-1 text-[10px] font-black uppercase tracking-widest rounded-md ${isLocked ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'}`}>
            {isLocked ? 'Closed' : 'Open'}
          </span>
        </div>
      </div>

      {/* On a phone the status gets its own line under the buttons */}
      <SaveStatus isDirty={isDirty} saveState={saveState} isLocked={isLocked} isClosingOut={isClosingOut} />

      {/* ACTIONS */}
      <div className="flex items-center gap-2 shrink-0">
        {!isLocked && !isClosingOut && (
          <>
            <button onClick={onSave} disabled={saveState === 'saving' || !isDirty} className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-default text-slate-900 font-extrabold px-3 md:px-5 py-2 rounded-xl text-sm transition-all shadow-sm flex items-center justify-center" title="Save Changes">
              💾 <span className="hidden md:inline ml-2">Save Changes</span>
            </button>
            {canCloseOut && (
              <button 
                onClick={onStartCloseOut}
                className="bg-red-500 hover:bg-red-400 text-white font-extrabold px-3 md:px-5 py-2 rounded-xl text-sm transition-all shadow-sm flex items-center justify-center" title={`Close Out ${activeYear}`}
              >
                🔒 <span className="hidden md:inline ml-2">Close Out {activeYear}</span>
              </button>
            )}
          </>
        )}

        {isLocked && (
          <>
            <button onClick={onUnlock} className="bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-300 font-bold px-3 md:px-5 py-2 rounded-xl text-sm transition-all shadow-sm flex items-center justify-center" title="Unlock Actuals">
              🔓 <span className="hidden md:inline ml-2">Unlock Actuals</span>
            </button>
            <button 
              onClick={onNextYear}
              disabled={saveState === 'saving'}
              className="bg-blue-500 hover:bg-blue-400 text-white font-black px-3 md:px-5 py-2 rounded-xl text-sm transition-all shadow-sm flex items-center justify-center"
            >
              ➡️ <span className="hidden md:inline ml-2">{years[nextYear] ? `Go to ${nextYear}` : `Start ${nextYear} Plan`}</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default YearBar;
