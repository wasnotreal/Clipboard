import React from 'react';
import { motion } from 'framer-motion';
import { Trash2, Pin, Terminal, Link, Type, Code, Key, FileText } from 'lucide-react';
import { ClipboardItemData, ClipboardType } from '@/types';
import { cn } from '@/lib/utils';

const TYPE_ICONS: Record<ClipboardType, React.ElementType> = {
  command: Terminal,
  url: Link,
  text: Type,
  code: Code,
  credentials: Key,
  other: FileText,
};

const TYPE_COLORS: Record<ClipboardType, string> = {
  command: 'border-l-cat-cmd',
  url: 'border-l-cat-url',
  text: 'border-l-cat-text',
  code: 'border-l-cat-code',
  credentials: 'border-l-cat-cred',
  other: 'border-l-cat-other',
};

export function ClipboardItem({
  item,
  onPin,
  onDelete,
}: {
  item: ClipboardItemData;
  onPin: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const Icon = TYPE_ICONS[item.type];

  return (
    <motion.div
      layout
      className={cn(
        "group relative bg-card p-4 rounded-r-md border-l-[6px] transition-all cursor-pointer mb-3",
        TYPE_COLORS[item.type]
      )}
      onClick={() => navigator.clipboard.writeText(item.content)}
    >
      <div className="flex items-center gap-2 mb-2">
        <Icon size={14} className="text-muted-foreground" />
        <span className="text-xs uppercase font-semibold text-muted-foreground">{item.type}</span>
      </div>

      <pre className="font-mono text-sm line-clamp-3 break-words whitespace-pre-wrap overflow-wrap-anywhere">
        {item.content}
      </pre>

      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            onPin(item.id);
          }}
          className={cn("p-1 cursor-pointer", item.pinned ? "text-primary" : "text-muted-foreground")}
          aria-label={item.pinned ? "Unpin item" : "Pin item"}
        >
          <Pin size={14} className={item.pinned ? "fill-current" : ""} />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            onDelete(item.id);
          }}
          className="p-1 text-muted-foreground hover:text-destructive cursor-pointer"
          aria-label="Delete item"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </motion.div>
  );
}
