import { useState, useRef, useEffect } from "react";
import { Search, ChevronDown, X } from "lucide-react";

interface Option {
  value: string;
  label: string;
}

interface SearchableSelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  placeholder?: string;
}

export default function SearchableSelect({ label, value, onChange, options, placeholder = "Search..." }: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = options.find((o) => o.value === value);
  const filteredOptions = options.filter((o) => o.label.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-1 relative" ref={wrapperRef}>
      <label className="block text-sm font-medium text-text-primary">{label}</label>
      
      <div 
        className="w-full bg-bg-input border border-border-input text-text-primary rounded-lg text-sm p-2.5 flex items-center justify-between cursor-pointer focus-within:ring-2 focus-within:ring-accent/30 focus-within:border-accent"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className={selectedOption ? "text-text-primary truncate" : "text-text-muted truncate"}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <div className="flex items-center gap-1">
          {selectedOption && (
            <button 
              onClick={(e) => { e.stopPropagation(); onChange(""); setSearch(""); }} 
              className="text-text-muted hover:text-red-400 p-0.5 rounded-full"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <ChevronDown className="w-4 h-4 text-text-muted" />
        </div>
      </div>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-bg-primary border border-border-primary rounded-xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-100">
          <div className="p-2 border-b border-border-primary">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
              <input
                type="text"
                autoFocus
                className="w-full bg-bg-input border border-border-input text-text-primary rounded-lg text-sm py-2 pl-9 pr-3 outline-none focus:border-accent transition-colors"
                placeholder="Search by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          
          <div className="max-h-60 overflow-y-auto p-1">
            {filteredOptions.length === 0 ? (
              <div className="p-3 text-center text-sm text-text-muted">No students found</div>
            ) : (
              filteredOptions.map((opt) => (
                <div
                  key={opt.value}
                  className={`px-3 py-2 text-sm rounded-lg cursor-pointer transition-colors ${opt.value === value ? "bg-accent/10 text-accent font-bold" : "text-text-secondary hover:bg-bg-input hover:text-text-primary"}`}
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                    setSearch("");
                  }}
                >
                  {opt.label}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
