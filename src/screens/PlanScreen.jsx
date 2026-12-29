import Tooltip from '../components/ui/Tooltip';
import ProfileBar from '../components/layout/ProfileBar';
import IncomeManager from '../components/IncomeManager';
import AssetManager from '../components/AssetManager';
import DebtManager from '../components/DebtManager';
import SpendingManager from '../components/SpendingManager';
import AssetContributionManager from '../components/AssetContributionManager';
import DebtContributionManager from '../components/DebtContributionManager';
import UnallocatedCashTracker from '../components/UnallocatedCashTracker';
import FoundationSummary from '../components/FoundationSummary';
import AllocationSummary from '../components/AllocationSummary';
import NetWorthProjection from '../components/NetWorthProjection';
import ActionChecklist from '../components/ActionChecklist';
import CashFlowSankey from '../components/CashFlowSankey';

function EstimateNotice({ source, onDismiss }) {
  return (
    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-8 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-amber-900">
        <strong>Starting balances are estimates.</strong> {source} isn't closed yet, so these are what its plan expected by December 31. Update them when you know the real ones.
      </p>
      <button onClick={onDismiss} className="bg-white border border-amber-300 text-amber-900 text-sm font-bold px-4 py-2 rounded-xl hover:bg-amber-100 transition-colors">These are right now</button>
    </div>
  );
}

function PlanScreen({
  activeYear, data, setters, totals, savedPlan, isLocked, isClosingOut, saveState,
  onCancelCloseOut, onConfirmCloseOut, onOpenHomeWizard, onCreateLinkedAsset, onCreateLinkedDebt,
}) {
  return (
    <>
      <ProfileBar data={data} setters={setters} year={activeYear} isLocked={isLocked} />
      {data.estimatedFrom && !isLocked && !isClosingOut && (
        <EstimateNotice source={data.estimatedFrom} onDismiss={() => setters.estimatedFrom(null)} />
      )}

    {/* STEP 1: FOUNDATION / INVENTORY */}
    <div className={`mb-16 mt-4 ${isClosingOut ? 'ring-4 ring-red-500/20 p-6 rounded-3xl bg-red-50/10' : ''}`}>
      <div className="mb-6 border-b border-gray-200 pb-4">
        <h2 className="text-3xl font-extrabold text-gray-900">
          {isClosingOut ? `Final ${activeYear} Inventory (Dec 31st)` : `Step 1: Current Inventory`}
        </h2>
        <div className={`${isClosingOut ? 'text-red-500 font-bold' : 'text-gray-500'} mt-1 flex items-center`}>
          {isClosingOut 
            ? "Update these balances to exactly match your real-life bank and loan statements today." 
            : "Log your exact starting asset/debt balances, and income sources as of January 1st to establish your baseline."}
          {!isClosingOut && <Tooltip message="This represents Day 1 of your financial year." />}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <IncomeManager data={data.incomeData} setData={setters.incomeData} isLocked={isLocked} />
        <AssetManager data={data.assetData} setData={setters.assetData} isClosingOut={isClosingOut} contributions={data.assetContributions} planSnapshot={savedPlan} isLocked={isLocked} onOpenHomeWizard={onOpenHomeWizard} projectedAssets={totals.totalProjections.projectedAssets} />
        <DebtManager data={data.debtData} setData={setters.debtData} isClosingOut={isClosingOut} contributions={data.debtContributions} planSnapshot={savedPlan} isLocked={isLocked} projectedDebts={totals.totalProjections.projectedDebts} />
      </div>

      {isClosingOut && (
        <div className="mt-8 bg-red-50 border-2 border-red-200 p-6 rounded-2xl flex flex-col items-center text-center shadow-sm">
          <h3 className="text-red-800 font-bold text-xl mb-2">Ready to lock in {activeYear}?</h3>
          <p className="text-red-600 text-sm mb-6 max-w-lg">By clicking this, the balances above will be permanently saved as your Year-End Actuals, and the year will be closed.</p>
          {saveState === 'failed' && <p role="alert" className="text-red-700 text-sm font-bold mb-4">That didn't save, so {activeYear} is still open. Your numbers are still here. Check your connection and try again.</p>}
            <div className="flex gap-4">
             <button onClick={onCancelCloseOut} className="px-6 py-3 text-red-600 font-bold hover:bg-red-100 rounded-xl transition-colors">Cancel</button>
             <button onClick={onConfirmCloseOut} disabled={saveState === 'saving'} className="disabled:opacity-60 px-8 py-3 bg-red-600 hover:bg-red-700 text-white font-black rounded-xl shadow-md transition-all">{saveState === 'saving' ? 'Saving...' : '🔒 Confirm & Close Out'}</button>
          </div>
        </div>
      )}
    </div>

    {/* REMAINING DASHBOARD SECTIONS */}
    {!isClosingOut && (
      <>
        <FoundationSummary incomeData={data.incomeData} taxReceipt={totals.taxReceipt} totalInvestments={totals.investments} debtContributions={data.debtContributions} />

        <div className="mb-6 border-b border-gray-200 pb-4">
          <h2 className="text-3xl font-extrabold text-gray-900">Step 2: Cash Flow Allocation</h2>
          <div className="text-gray-500 mt-1 flex items-center">
            Allocate your projected Net Income to expenses and investments. Goal: $0 Unallocated.
          </div>
        </div>

        <UnallocatedCashTracker unallocatedCashFlow={totals.unallocated} totalNetIncome={totals.netIncome} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start mb-12">
          <SpendingManager data={data.spendingData} setData={setters.spendingData} isLocked={isLocked} />          
          <AssetContributionManager data={data.assetContributions} setData={setters.assetContributions} assets={data.assetData} age={data.age} filingStatus={data.filingStatus} year={activeYear} onCreateLinkedAsset={onCreateLinkedAsset} isLocked={isLocked} />
          <DebtContributionManager data={data.debtContributions} setData={setters.debtContributions} debts={data.debtData} onCreateLinkedDebt={onCreateLinkedDebt} isLocked={isLocked} />
        </div>

        <AllocationSummary 
          totalNetIncome={totals.netIncome} totalMandatory={totals.mandatory} totalDiscretionary={totals.discretionary} totalInvestments={totals.investments}
          currentRunwayMonths={totals.currentRunwayMonths} projectedRunwayMonths={totals.projectedRunwayMonths} liquidCash={totals.liquidCash} projectedLiquidCash={totals.projectedLiquidCash}
          monthlyMandatory={totals.monthlyMandatory} isRunwayLow={totals.isRunwayLow}
        />

        <NetWorthProjection 
          totalProjections={totals.totalProjections} 
          liquidProjections={totals.liquidProjections} 
          hasRealEstate={totals.hasRealEstate} 
        />

        <ActionChecklist contributions={data.assetContributions} setContributions={setters.assetContributions} debts={data.debtContributions} setDebts={setters.debtContributions} foundationAssets={data.assetData} foundationDebts={data.debtData}
            completedSteps={data.completedSteps} setCompletedSteps={setters.completedSteps} isLocked={isLocked}
          />

        <CashFlowSankey 
          grossIncome={totals.grossIncome} netIncome={totals.netIncome} mandatory={totals.mandatory} discretionary={totals.discretionary} investments={totals.investments} unallocated={totals.unallocated}
          incomeData={data.incomeData} taxReceipt={totals.taxReceipt} spendingData={data.spendingData} assetContributions={data.assetContributions} debtContributions={data.debtContributions}
        />
      </>
    )}
    </>
  );
}

export default PlanScreen;
