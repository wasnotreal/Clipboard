import { useState, useEffect, useCallback, useRef } from 'react';
import { ClipboardItemData, ClipboardType } from '../types';

const API_BASE = 'http://127.0.0.1:3001/api/clipboard';

export function useClipboard() {
  const [history, setHistory] = useState<ClipboardItemData[]>([]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<ClipboardType | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Use refs to store current filter values for manual refresh
  const searchRef = useRef('');
  const categoryRef = useRef<ClipboardType | 'all'>('all');

  // Check server connection
  const checkConnection = useCallback(async () => {
    try {
      const response = await fetch('http://127.0.0.1:3001/health');
      if (response.ok) {
        setConnected(true);
        setError(null);
      } else {
        setConnected(false);
        setError('Server returned an error');
      }
    } catch (error) {
      setConnected(false);
      setError('Cannot connect to server. Make sure the backend is running on port 3001.');
    }
  }, []);

  // Core fetch function - without dependencies on search/category
  const doFetch = useCallback(async (searchVal?: string, categoryVal?: ClipboardType | 'all') => {
    try {
      const params = new URLSearchParams();
      const actualSearch = searchVal ?? searchRef.current;
      const actualCategory = categoryVal ?? categoryRef.current;
      
      if (actualCategory !== 'all') params.append('type', actualCategory);
      if (actualSearch) params.append('search', actualSearch);
      
      const response = await fetch(`${API_BASE}?${params}`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      setHistory(data.items || []);
      setConnected(true);
      setError(null);
    } catch (error) {
      console.error('Failed to fetch clipboard items:', error);
      setConnected(false);
      setError('Failed to fetch clipboard items');
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch items when filters change
  useEffect(() => {
    searchRef.current = search;
    categoryRef.current = activeCategory;
    checkConnection();
    doFetch(search, activeCategory);
  }, [search, activeCategory, checkConnection, doFetch]);

  // Auto-refresh every 1 second using stored filter values
  useEffect(() => {
    const interval = setInterval(() => {
      doFetch();
    }, 1000);
    
    return () => clearInterval(interval);
  }, [doFetch]);

  const filteredHistory = history;
  const pinnedItems = filteredHistory.filter(item => item.pinned);
  const recentItems = filteredHistory.filter(item => !item.pinned);

  const togglePin = useCallback(async (id: string) => {
    try {
      console.log('Toggling pin for:', id);
      const response = await fetch(`${API_BASE}/${id}/pin`, { method: 'PATCH' });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      console.log('Pin toggled:', data);
      await doFetch(); // Refresh with current filters
    } catch (error) {
      console.error('Failed to toggle pin:', error);
      setError('Failed to toggle pin');
    }
  }, [doFetch]);

  const deleteItem = useCallback(async (id: string) => {
    try {
      console.log('Deleting item:', id);
      const response = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      console.log('Item deleted:', data);
      await doFetch(); // Refresh with current filters
    } catch (error) {
      console.error('Failed to delete item:', error);
      setError('Failed to delete item');
    }
  }, [doFetch]);

  const clearHistory = useCallback(async () => {
    try {
      const response = await fetch(API_BASE, { method: 'DELETE' });
      if (response.ok) {
        await doFetch(); // Refresh with current filters
      }
    } catch (error) {
      console.error('Failed to clear history:', error);
      setError('Failed to clear history');
    }
  }, [doFetch]);

  return {
    history,
    pinnedItems,
    recentItems,
    search,
    setSearch,
    activeCategory,
    setActiveCategory,
    togglePin,
    deleteItem,
    clearHistory,
    loading,
    connected,
    error,
  };
}
