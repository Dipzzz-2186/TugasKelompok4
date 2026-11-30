import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

/**
 * Custom styled dropdown replacing native browser <select> elements.
 * Accepts options as [{ value, label, sublabel? }].
 */
export function CustomSelect({
  value,
  onChange,
  options = [],
  placeholder = 'Pilih opsi...',
  required = false,
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const selectedOption = options.find((opt) => String(opt.value) === String(value));

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {required && (
        <input
          tabIndex={-1}
          value={value ?? ''}
          onChange={() => {}}
          required
          aria-hidden="true"
          className="sr-only"
        />
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-2 px-3.5 py-2 text-sm text-left rounded-lg border transition-all ${
          open
            ? 'bg-white border-emerald-800 ring-2 ring-emerald-900/10'
            : 'bg-[#FAFAF8] hover:bg-white border-stone-300'
        }`}
      >
        <span className={`truncate ${selectedOption ? 'text-stone-900 font-medium' : 'text-stone-400'}`}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-stone-400 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180 text-emerald-800' : ''
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 mt-1.5 z-50 bg-white border border-stone-200 rounded-xl shadow-[0_10px_28px_-6px_rgba(17,24,21,0.16)] py-1.5 max-h-60 overflow-y-auto">
          {options.length === 0 ? (
            <div className="px-3.5 py-2.5 text-xs text-stone-400">Tidak ada pilihan tersedia</div>
          ) : (
            options.map((opt) => {
              const isSelected = String(opt.value) === String(value);
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full px-3.5 py-2 text-left flex items-center justify-between gap-2 text-xs transition-colors ${
                    isSelected
                      ? 'bg-emerald-50/80 text-emerald-950 font-semibold'
                      : 'text-stone-700 hover:bg-[#F4F4F1] hover:text-stone-900'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate">{opt.label}</div>
                    {opt.sublabel && (
                      <div className="text-[11px] text-stone-400 truncate mt-0.5">{opt.sublabel}</div>
                    )}
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-emerald-800 shrink-0" />}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
