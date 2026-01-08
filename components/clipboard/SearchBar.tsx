import { Search } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-md pb-4 pt-2">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search clipboard history..."
          className="w-full pl-10 pr-4 py-2 bg-card/50 border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
          data-testid="input-search"
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 pointer-events-none">
            <span className="text-[10px] bg-background/50 px-1.5 py-0.5 rounded text-muted-foreground border border-white/5">CTRL</span>
            <span className="text-[10px] bg-background/50 px-1.5 py-0.5 rounded text-muted-foreground border border-white/5">F</span>
        </div>
      </div>
    </div>
  );
}
