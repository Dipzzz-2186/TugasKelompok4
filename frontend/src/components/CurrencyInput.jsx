/**
 * Rupiah currency input displaying "Rp" prefix and live thousand separators (100.000),
 * while passing clean numeric values to `onChange`.
 */
export function CurrencyInput({ value, onChange, required = false, placeholder = '0', className = '' }) {
  const numericVal = Number(value) || 0;
  const formatted = numericVal > 0 ? new Intl.NumberFormat('id-ID').format(numericVal) : '';

  const handleChange = (e) => {
    const digitsOnly = e.target.value.replace(/\D/g, '');
    onChange(digitsOnly === '' ? 0 : Number(digitsOnly));
  };

  return (
    <div className={`relative flex items-center ${className}`}>
      <span className="absolute left-3 text-xs font-semibold font-mono text-stone-500 select-none pointer-events-none">
        Rp
      </span>
      <input
        type="text"
        inputMode="numeric"
        required={required}
        value={formatted}
        onChange={handleChange}
        placeholder={placeholder}
        className="w-full pl-9 pr-3 py-2 text-sm font-mono tabular-nums bg-[#FAFAF8] border border-stone-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-900/10 focus:border-emerald-800 transition"
      />
    </div>
  );
}
