import { cn } from "@/lib/utils";
import { ClipboardType } from "@/types";
import { Terminal, Link, Type, Code, Key, FileText, LayoutGrid, Trash2, Paperclip } from "lucide-react";

interface SidebarProps {
  activeCategory: ClipboardType | 'all';
  onCategoryChange: (category: ClipboardType | 'all') => void;
  onClearHistory: () => void;
}

const CATEGORIES: { id: ClipboardType | 'all'; label: string; icon: any }[] = [
  { id: 'all', label: 'All Items', icon: LayoutGrid },
  { id: 'code', label: 'Code Snippets', icon: Code },
  { id: 'url', label: 'URLs', icon: Link },
  { id: 'command', label: 'Terminal', icon: Terminal },
  { id: 'credentials', label: 'Secrets', icon: Key },
  { id: 'text', label: 'Plain Text', icon: Type },
  { id: 'other', label: 'Other', icon: FileText },
];

export function Sidebar({ activeCategory, onCategoryChange, onClearHistory }: SidebarProps) {
  return (
    <aside className="w-16 hover:w-64 bg-background border-r border-border flex flex-col h-screen fixed left-0 top-0 z-20 transition-all duration-300 group overflow-hidden">
      <div className="p-4 flex items-center gap-3">
        <div className="min-w-[32px] h-8 bg-primary/20 rounded-md flex items-center justify-center text-primary">
          <Paperclip size={20} />
        </div>
        <h1 className="font-bold text-lg tracking-tight text-foreground opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
          ClipBoard
        </h1>
      </div>

      <nav className="flex-1 px-2 space-y-1 overflow-y-auto overflow-x-hidden">
        <div className="text-[10px] font-semibold text-muted-foreground mb-4 mt-2 px-2 uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
          Categories
        </div>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => onCategoryChange(cat.id)}
            className={cn(
              "w-full flex items-center gap-4 px-3 py-2 text-sm font-medium rounded-md transition-all duration-200",
              activeCategory === cat.id
                ? "bg-primary/20 text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            )}
          >
            <div className="min-w-[16px] flex justify-center">
              <cat.icon size={18} className={activeCategory === cat.id ? "text-primary" : ""} />
            </div>
            <span className="opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
              {cat.label}
            </span>
          </button>
        ))}
      </nav>

      <div className="p-2 border-t border-border">
        <button
          onClick={onClearHistory}
          className="w-full flex items-center gap-4 px-3 py-2 text-sm text-destructive hover:bg-destructive/10 rounded-md transition-colors"
        >
          <div className="min-w-[16px] flex justify-center">
            <Trash2 size={18} />
          </div>
          <span className="opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            Clear History
          </span>
        </button>
      </div>
    </aside>
  );
}
