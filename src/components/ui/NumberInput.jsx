import { useState } from 'react';

const format = (value) => (value ? value.toLocaleString('en-US', { maximumFractionDigits: 2 }) : '');

/**
 * Number field that leaves the text alone while you type, so decimals work and
 * the cursor stays put. Commas are added when you leave the field.
 */
function NumberInput({ value, onChange, allowNegative = false, onFocus, onBlur, ...props }) {
  const [draft, setDraft] = useState(null); // null when not being edited

  const handleChange = (e) => {
    const text = e.target.value.replace(/[$\s]/g, '');
    const pattern = allowNegative ? /^-?[\d,]*\.?\d*$/ : /^[\d,]*\.?\d*$/;
    if (!pattern.test(text)) return;
    setDraft(text);
    onChange(parseFloat(text.replace(/,/g, '')) || 0);
  };

  return (
    <input
      {...props}
      type="text"
      inputMode="decimal"
      value={draft ?? format(value)}
      onFocus={(e) => { setDraft(format(value)); onFocus?.(e); }}
      onChange={handleChange}
      onBlur={(e) => { setDraft(null); onBlur?.(e); }}
    />
  );
}

export default NumberInput;
