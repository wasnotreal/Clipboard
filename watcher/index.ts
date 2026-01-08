import clipboardy from 'clipboardy';
import { setTimeout as sleep } from 'timers/promises';

const API_BASE = 'http://127.0.0.1:3001/api/clipboard';
const POLL_INTERVAL = 500; // Check clipboard every 500ms
const IGNORE_RECENT_MS = 2000; // Ignore clipboard changes for 2 seconds after we add something

let lastContent = '';
let isRunning = true;
let lastAddedTime = 0;
let recentlyAdded = new Set<string>(); // Track recently added content to avoid duplicates

async function sendToBackend(content: string) {
  try {
    const response = await fetch(API_BASE, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ content }),
    });

    if (response.ok) {
      const data = await response.json();
      console.log(`✓ Added: ${content.substring(0, 50)}${content.length > 50 ? '...' : ''}`);
      // Mark this content as recently added to avoid re-adding it
      recentlyAdded.add(content);
      lastAddedTime = Date.now();
      // Remove from set after ignore period
      setTimeout(() => {
        recentlyAdded.delete(content);
      }, IGNORE_RECENT_MS);
      return true;
    } else {
      console.error(`✗ Failed to add item: HTTP ${response.status}`);
      return false;
    }
  } catch (error) {
    console.error('✗ Error sending to backend:', error);
    return false;
  }
}

// Filter out unwanted clipboard content (console messages, dev tools spam, etc.)
function shouldIgnoreContent(content: string): boolean {
  const trimmed = content.trim();
  
  // Ignore empty content
  if (!trimmed) return true;
  
  // Ignore React DevTools messages
  if (trimmed.includes('Download the React DevTools')) return true;
  if (trimmed.includes('reactjs.org/link/react-devtools')) return true;
  
  // Ignore Electron security warnings
  if (trimmed.includes('Electron Security Warning')) return true;
  if (trimmed.includes('Insecure Content-Security-Policy')) return true;
  
  // Ignore console error patterns
  if (trimmed.startsWith('VM') && trimmed.includes('sandbox_bundle')) return true;
  if (trimmed.includes('chunk-') && trimmed.includes('.js?v=')) return true;
  
  // Ignore very short content (likely accidental)
  if (trimmed.length < 2) return true;
  
  return false;
}

async function watchClipboard() {
  console.log('🔍 Clipboard watcher started...');
  console.log('   Monitoring clipboard every', POLL_INTERVAL, 'ms');
  console.log('   Press Ctrl+C to stop\n');

  while (isRunning) {
    try {
      const currentContent = clipboardy.readSync();
      const now = Date.now();

      // Only send if content changed and is not empty
      if (currentContent && currentContent !== lastContent) {
        // Trim whitespace and check if it's actually different
        const trimmed = currentContent.trim();
        if (trimmed && trimmed !== lastContent.trim()) {
          // Skip if we recently added this content (within ignore window)
          const timeSinceLastAdd = now - lastAddedTime;
          if (timeSinceLastAdd < IGNORE_RECENT_MS && recentlyAdded.has(trimmed)) {
            // This is likely content we just added, ignore it
            lastContent = currentContent;
            continue;
          }
          
          // Filter out unwanted content
          if (!shouldIgnoreContent(trimmed)) {
            await sendToBackend(trimmed);
            lastContent = currentContent;
          } else {
            // Still update lastContent to avoid re-checking ignored content
            lastContent = currentContent;
          }
        }
      }
    } catch (error) {
      // clipboardy.readSync() can throw if clipboard is empty or inaccessible
      // Just continue polling
    }

    await sleep(POLL_INTERVAL);
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n👋 Stopping clipboard watcher...');
  isRunning = false;
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n\n👋 Stopping clipboard watcher...');
  isRunning = false;
  process.exit(0);
});

// Start watching
watchClipboard().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
