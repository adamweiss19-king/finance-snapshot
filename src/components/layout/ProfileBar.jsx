import NumberInput from '../ui/NumberInput';
import { getTaxTable } from '../../utils/taxTables';

function ProfileBar({ data, setters, year, isLocked }) {
  const tax = getTaxTable(year);

  return (
    <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 mb-8 flex flex-wrap gap-6 items-center">
      <div className="flex items-center gap-3">
        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Age</label>
        <NumberInput aria-label="Age" value={data.age} onChange={(value) => setters.age(Math.round(value))} disabled={isLocked} className="w-20 bg-slate-50 border border-slate-200 rounded-lg p-2 text-sm font-bold text-slate-800 focus:ring-blue-500" />
      </div>

      <div className="flex items-center gap-3">
        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Filing Status</label>
        <select aria-label="Filing status" disabled={isLocked} value={data.filingStatus} onChange={(e) => setters.filingStatus(e.target.value)} className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-sm font-bold text-slate-800 cursor-pointer">
          <option value="Single">Single</option>
          <option value="Married Filing Jointly">Married Filing Jointly</option>
          <option value="Married Filing Separately">Married Filing Separately</option>
          <option value="Head of Household">Head of Household</option>
        </select>
      </div>

      <div className="flex items-center gap-3">
        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">State Tax</label>
        <select aria-label="State tax" disabled={isLocked} value={data.stateTaxLevel} onChange={(e) => setters.stateTaxLevel(e.target.value)} className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-sm font-bold text-slate-800 cursor-pointer">
          <option value="None">None (0%)</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
      </div>
      <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 text-xs text-blue-800 shadow-sm ml-auto">
        <strong>🧠 Using {tax.year} tax figures</strong>
        {!tax.isExact && <span className="block mt-0.5">The app doesn't have {year} figures.</span>}
      </div>
    </div>
  );
}

export default ProfileBar;
