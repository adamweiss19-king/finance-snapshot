import { useCallback, useEffect, useState } from 'react';

import AuditModal from '../components/AuditModal';
import HomeownerWizard from '../components/HomeOwnerWizard';
import LoadingScreen from '../components/layout/LoadingScreen';
import NavBar from '../components/layout/NavBar';
import YearBar from '../components/layout/YearBar';
import ResetModal from '../components/ResetModal';
import WelcomeModal from '../components/ui/WelcomeModal';
import WorkspaceLobby from '../components/WorkspaceLobby';
import YearInReviewModal from '../components/YearInReviewModal';
import { useFinancialState } from '../hooks/useFinancialState';
import { getDemoProfile } from '../utils/demoProfiles';
import { calculatePlanTotals } from '../utils/planTotals';
import {
  clearAllSnapshots, deleteSnapshot, getSnapshots, loadDemoProfileIntoStorage, renameSnapshot, saveSnapshot,
} from '../utils/storageEngine';
import { buildNextYearPlan, findUnchangedAccounts, normalizeYear } from '../utils/yearLogic';
import HistoryScreen from './HistoryScreen';
import LoadErrorScreen from './LoadErrorScreen';
import PlanScreen from './PlanScreen';

/** Everything behind the login: the years, the open year, and what you can do with them. */
function Workspace({ isGuest, onLogout }) {
  const [snapshots, setSnapshots] = useState({});
  const [loadState, setLoadState] = useState('loading'); // 'loading', 'ready' or 'failed'
  const [view, setView] = useState('Hub'); // 'Hub', 'Dashboard', 'History' or 'Welcome'

  // --- THE OPEN YEAR ---
  const { data, setters, setData } = useFinancialState();
  const [activeYear, setActiveYear] = useState(null);
  const [savedData, setSavedData] = useState(''); // the open year as last loaded or saved
  const [saveState, setSaveState] = useState('idle'); // 'idle', 'saving' or 'failed'
  const [isLocked, setIsLocked] = useState(false);
  const [isClosingOut, setIsClosingOut] = useState(false);

  // --- POPUPS ---
  const [unchangedAccounts, setUnchangedAccounts] = useState(null);
  const [showYearInReview, setShowYearInReview] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [isHomeWizardOpen, setIsHomeWizardOpen] = useState(false);

  const isSaving = saveState === 'saving';
  const isDirty = activeYear !== null && JSON.stringify(data) !== savedData;
  const totals = calculatePlanTotals(data, activeYear);

  // ===========================================================================
  // LOADING AND LEAVING
  // ===========================================================================

  const loadYears = useCallback(async () => {
    const years = await getSnapshots();
    if (years) setSnapshots(years);
    setLoadState(years ? 'ready' : 'failed');
  }, []);

  useEffect(() => { loadYears(); }, [loadYears]);

  useEffect(() => {
    if (!isDirty && !isSaving) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty, isSaving]);

  // Nothing may swap the open year out from under a save that is still running.
  const canLeaveYear = () =>
    !isSaving && (!isDirty || window.confirm(`You have unsaved changes in ${activeYear}. Leave without saving them?`));

  const showYear = (year, years) => {
    const { status, plan, actuals } = years[year];
    const isClosed = status === 'closed';
    const loaded = normalizeYear(isClosed && actuals ? actuals : plan);
    setData(loaded);
    setSavedData(JSON.stringify(loaded));
    setActiveYear(year);
    setIsLocked(isClosed);
    setIsClosingOut(false);
    setSaveState('idle');
    setView('Dashboard');
  };

  const handleOpenYear = (year) => {
    if (year === activeYear) setView('Dashboard');
    else if (canLeaveYear()) showYear(year, snapshots);
  };

  const handleLogout = () => {
    if (canLeaveYear()) onLogout();
  };

  // ===========================================================================
  // SAVING
  // ===========================================================================

  /** Saves one half of a year. Returns all years with the saved one in place, or null if it failed. */
  const storeYear = async (year, yearData, type, status) => {
    setSaveState('saving');
    const { totalProjections } = calculatePlanTotals(yearData, year);
    const saved = await saveSnapshot(year, { ...yearData, projections: totalProjections }, type, status);
    setSaveState(saved ? 'idle' : 'failed');
    if (!saved) return null;
    setSnapshots((years) => ({ ...years, [year]: saved }));
    return { ...snapshots, [year]: saved };
  };

  const savePlan = async () => {
    const years = await storeYear(activeYear, data, 'plan', 'open');
    if (years) setSavedData(JSON.stringify(data));
    return Boolean(years);
  };

  const handleCreateYear = async (year) => {
    if (snapshots[year]) {
      alert(`❌ Error: A workspace for ${year} already exists.`);
      return;
    }
    if (!canLeaveYear()) return;
    const years = await storeYear(year, buildNextYearPlan(snapshots, year), 'plan', 'open');
    if (years) {
      showYear(year, years);
    } else {
      setSaveState('idle');
      alert(`❌ ${year} couldn't be created. Check your connection and try again.`);
    }
  };

  const handleNextYear = () => {
    const nextYear = String(parseInt(activeYear, 10) + 1);
    if (snapshots[nextYear]) handleOpenYear(nextYear);
    else handleCreateYear(nextYear);
  };

  // ===========================================================================
  // CLOSING OUT A YEAR
  // ===========================================================================

  const handleStartCloseOut = async () => {
    // The plan is what the final numbers get compared with, so it has to be saved first.
    if (isDirty && !(await savePlan())) return;
    setIsClosingOut(true);
  };

  const handleCancelCloseOut = () => {
    if (isDirty && !window.confirm('Cancel the close-out? The final balances you entered will be lost.')) return;
    showYear(activeYear, snapshots);
  };

  const closeOut = async () => {
    setUnchangedAccounts(null);
    const years = await storeYear(activeYear, { ...data, estimatedFrom: null }, 'actuals', 'closed');
    if (!years) return; // stay in close-out with the numbers still on screen
    showYear(activeYear, years);
    setShowYearInReview(true);
  };

  const handleConfirmCloseOut = () => {
    const unchanged = findUnchangedAccounts(snapshots[activeYear]?.plan, data);
    if (unchanged.length > 0) setUnchangedAccounts(unchanged);
    else closeOut();
  };

  // ===========================================================================
  // MANAGING YEARS
  // ===========================================================================

  const handleDeleteYear = async (year) => {
    if (isSaving) return;
    if (!(await deleteSnapshot(year))) {
      alert('❌ Error: Could not delete the year. Please check your connection.');
      return;
    }
    setSnapshots((years) => Object.fromEntries(Object.entries(years).filter(([y]) => y !== year)));
    if (activeYear === year) setActiveYear(null);
  };

  const handleRenameYear = async (oldYear, newYear) => {
    if (isSaving) return;
    if (snapshots[newYear]) {
      alert(`❌ Error: A snapshot for ${newYear} already exists.`);
      return;
    }
    if (!(await renameSnapshot(oldYear, newYear))) {
      alert('❌ Rename failed. Check your connection.');
      return;
    }
    setSnapshots(({ [oldYear]: renamed, ...rest }) => ({ ...rest, [newYear]: renamed }));
    if (activeYear === oldYear) setActiveYear(newYear);
  };

  const handleLoadProfile = async (profileName) => {
    if (isSaving) return;
    if (Object.keys(snapshots).length > 0) {
      if (!isGuest) {
        alert('Demos only load into an empty account, so they can never replace your own years. To look at one, log out and continue as a guest.');
        return;
      }
      if (!window.confirm('Load this demo? It replaces every year saved in this browser.')) return;
    }
    const years = await loadDemoProfileIntoStorage(getDemoProfile(profileName));
    if (!years) {
      alert('❌ Failed to load the demo. Check your connection.');
      return;
    }
    setSnapshots(years);
    showYear(Object.keys(years).sort().at(-1), years);
  };

  const handleReset = async () => {
    if (isSaving) return;
    if (!(await clearAllSnapshots())) {
      alert('❌ Error: Could not delete data.');
      return;
    }
    setSnapshots({});
    setActiveYear(null);
    setShowResetModal(false);
    setView('Hub');
  };

  // ===========================================================================
  // LINKED ACCOUNTS
  // ===========================================================================

  const addAsset = (asset) => setters.assetData((assets) => [...assets, asset]);
  const addDebt = (debt) => setters.debtData((debts) => [...debts, debt]);
  const linkTo = (contributionId, linkedId) => (items) =>
    items.map((c) => (c.id === contributionId ? { ...c, linkedId } : c));

  const handleSaveHomeWizard = (home) => {
    const assetId = Date.now();
    const debtId = assetId + 1;
    addAsset({ id: assetId, name: home.name, bucket: 'Real Estate', category: home.category, balance: home.homeValue, growth: 3 });
    if (home.mortgageBalance > 0) {
      addDebt({ id: debtId, name: `${home.name} Mortgage`, balance: home.mortgageBalance, interestRate: home.interestRate, linkedAssetId: assetId });
      setters.debtContributions((items) => [
        ...items,
        { id: assetId + 2, name: `Mortgage (${home.name})`, type: 'Mandatory', amount: home.monthlyPayment * 12, linkedId: debtId },
      ]);
    }
    setIsHomeWizardOpen(false);
  };

  const handleCreateLinkedAsset = (contributionId, name) => {
    const id = Date.now();
    addAsset({ id, name: name || 'New Investment Account', bucket: 'Investment (Non-Retirement)', category: 'Brokerage Account', balance: 0, growth: 7 });
    setters.assetContributions(linkTo(contributionId, id));
  };

  const handleCreateLinkedDebt = (contributionId, name) => {
    const id = Date.now();
    addDebt({ id, name: name || 'New Liability', balance: 0, interestRate: 0, linkedAssetId: '' });
    setters.debtContributions(linkTo(contributionId, id));
  };

  // ===========================================================================
  // RENDER
  // ===========================================================================

  if (loadState === 'loading') return <LoadingScreen />;
  if (loadState === 'failed') {
    return <LoadErrorScreen onLogout={onLogout} onRetry={() => { setLoadState('loading'); loadYears(); }} />;
  }
  if (view === 'Welcome') return <WelcomeModal onStart={() => setView('Hub')} />;

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20">
      <NavBar view={view} onNavigate={setView} onLogout={handleLogout} isGuest={isGuest} />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 mt-8">
        {view === 'Hub' && (
          <div className="animate-fade-in">
            <WorkspaceLobby
              snapshots={snapshots}
              onSelectYear={handleOpenYear}
              onCreateNew={handleCreateYear}
              onDeleteYear={handleDeleteYear}
              onRenameYear={handleRenameYear}
              onLoadProfile={handleLoadProfile}
            />
          </div>
        )}

        {view === 'Dashboard' && !activeYear && (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm mt-8 max-w-2xl mx-auto animate-fade-in">
            <div className="text-6xl mb-4">📁</div>
            <h2 className="text-2xl font-black text-slate-800 mb-2">No Workspace Selected</h2>
            <p className="text-slate-500 mb-8">You need to open a year from the Hub before you can start planning.</p>
            <button onClick={() => setView('Hub')} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-xl transition-colors shadow-md">
              Go to Hub
            </button>
          </div>
        )}

        {view === 'Dashboard' && activeYear && (
          <div className="animate-fade-in">
            <YearBar
              years={snapshots} activeYear={activeYear} isLocked={isLocked} isClosingOut={isClosingOut}
              isDirty={isDirty} saveState={saveState} canCloseOut={data.incomeData.length > 0}
              onSelectYear={handleOpenYear} onSave={savePlan} onStartCloseOut={handleStartCloseOut}
              onUnlock={() => { setIsLocked(false); setIsClosingOut(true); }} onNextYear={handleNextYear}
            />
            <PlanScreen
              activeYear={activeYear} data={data} setters={setters} totals={totals} savedPlan={snapshots[activeYear]?.plan}
              isLocked={isLocked} isClosingOut={isClosingOut} saveState={saveState}
              onCancelCloseOut={handleCancelCloseOut} onConfirmCloseOut={handleConfirmCloseOut}
              onOpenHomeWizard={setIsHomeWizardOpen}
              onCreateLinkedAsset={handleCreateLinkedAsset} onCreateLinkedDebt={handleCreateLinkedDebt}
            />
          </div>
        )}

        {view === 'History' && <HistoryScreen snapshots={snapshots} />}
      </main>

      <footer className="mt-12 mb-8 text-center text-xs text-slate-400 max-w-3xl mx-auto flex flex-col items-center gap-4">
        <p>
          <strong>Disclaimer:</strong> This application is a personal planning tool provided for educational and informational purposes only. I am not a financial advisor.
        </p>
        <button onClick={() => setShowResetModal(true)} className="text-[10px] font-black uppercase tracking-widest text-red-300 hover:text-red-500 transition-colors border border-red-200 hover:bg-red-50 px-3 py-1.5 rounded-md">
          ⚠️ Reset App & Delete All Data
        </button>
      </footer>

      {unchangedAccounts && (
        <AuditModal accounts={unchangedAccounts} onBack={() => setUnchangedAccounts(null)} onAccept={closeOut} />
      )}
      {showYearInReview && (
        <YearInReviewModal
          year={activeYear} snap={snapshots[activeYear]}
          onClose={() => setShowYearInReview(false)} onStartNextYear={handleNextYear}
        />
      )}
      <HomeownerWizard isOpen={isHomeWizardOpen} onClose={() => setIsHomeWizardOpen(false)} onSave={handleSaveHomeWizard} />
      {showResetModal && <ResetModal onCancel={() => setShowResetModal(false)} onConfirm={handleReset} />}
    </div>
  );
}

export default Workspace;
