import { Sidebar } from "@/components/clipboard/Sidebar";
import { ClipboardItem } from "@/components/clipboard/ClipboardItem";
import { SearchBar } from "@/components/clipboard/SearchBar";
import { useClipboard } from "@/hooks/useClipboard";
import { AnimatePresence, motion } from "framer-motion";

export default function Home() {
  const { 
    pinnedItems, 
    recentItems, 
    search, 
    setSearch, 
    activeCategory, 
    setActiveCategory,
    togglePin,
    deleteItem,
    clearHistory,
    connected,
    error
  } = useClipboard();

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#1a1a1a', color: '#fff', display: 'flex', overflow: 'hidden' }}>
      <Sidebar 
        activeCategory={activeCategory} 
        onCategoryChange={setActiveCategory} 
        onClearHistory={clearHistory}
      />
      
      <main style={{ 
        flex: 1, 
        marginLeft: '64px', 
        padding: 'clamp(16px, 4vw, 32px)', 
        width: 'calc(100% - 64px)', // Account for sidebar width
        maxWidth: '56rem', // Max content width
        minWidth: 0, // Allows flex item to shrink below content size
        overflowX: 'hidden', // Prevents horizontal overflow
        overflowY: 'auto', // Allows vertical scrolling
        boxSizing: 'border-box',
        wordWrap: 'break-word',
        overflowWrap: 'break-word'
      }}>
        <header style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold' }}>Clipboard History</h2>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '6px',
              padding: '4px 8px',
              borderRadius: '4px',
              backgroundColor: connected ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
              border: `1px solid ${connected ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`
            }}>
              <span style={{ 
                width: '8px', 
                height: '8px', 
                borderRadius: '50%', 
                backgroundColor: connected ? '#22c55e' : '#ef4444',
                animation: connected ? 'none' : 'pulse 2s infinite'
              }}></span>
              <span style={{ fontSize: '12px', color: connected ? '#22c55e' : '#ef4444', fontWeight: '600' }}>
                {connected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
          </div>
          {error && (
            <p style={{ color: '#ef4444', fontSize: '12px', marginBottom: '8px', padding: '8px', backgroundColor: 'rgba(239, 68, 68, 0.1)', borderRadius: '4px' }}>
              {error}
            </p>
          )}
          <p style={{ color: '#999', fontSize: '14px' }}>
            Automatic tracking enabled. Press <span style={{ color: '#fff', fontFamily: 'monospace' }}>Ctrl+Shift+V</span> to toggle overlay.
          </p>
        </header>

        <SearchBar value={search} onChange={setSearch} />

        <div style={{ marginTop: '24px' }}>
          <section>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', color: '#999' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#fff' }}></span>
              Recent History
            </div>
            
            <AnimatePresence mode="popLayout">
              {recentItems.length === 0 && pinnedItems.length === 0 ? (
                 <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center', padding: '48px 0', color: '#999', border: '1px dashed #333', borderRadius: '8px' }}>
                   <p>No items found matching criteria.</p>
                 </motion.div>
              ) : (
                recentItems.map(item => (
                  <ClipboardItem key={item.id} item={item} onPin={togglePin} onDelete={deleteItem} />
                ))
              )}
            </AnimatePresence>
          </section>

          <AnimatePresence>
            {pinnedItems.length > 0 && (
              <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ marginTop: '32px', paddingTop: '32px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', color: '#999' }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#fff' }}></span>
                    Safe Vault / Pinned Items
                  </div>
                </div>
                <div style={{ opacity: 0.8 }}>
                  {pinnedItems.map(item => (
                    <ClipboardItem key={item.id} item={item} onPin={togglePin} onDelete={deleteItem} />
                  ))}
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}