import { useState, useEffect, useCallback, useRef } from 'react';
import type { ApexTrigger } from '../types';

export const useActiveTriggers = () => {
  const [triggers, setTriggers] = useState<ApexTrigger[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTrigger, setSelectedTrigger] = useState<ApexTrigger | null>(null);
  const [page, setPage] = useState<number>(0);
  const [size] = useState<number>(10);
  const [syncing, setSyncing] = useState(false);
  const [syncTick, setSyncTick] = useState(0);
  const wasSyncing = useRef(false);

  const fetchTriggers = useCallback(async () => {
    setLoading(true);
    try {
      let url = `/api/sfdc/metadata/triggers/db?page=${page}&size=${size}`;
      if (searchTerm) {
        url += `&name=${encodeURIComponent(searchTerm)}`;
      }
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch triggers');
      const data = await response.json();
      setTriggers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, size, searchTerm, syncTick]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTriggers();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchTriggers]);

  useEffect(() => {
    let timer: number;
    let cancelled = false;
    const checkSync = async () => {
      try {
        const response = await fetch('/api/sfdc/metadata/sync-status');
        if (response.ok) {
          const data = await response.json();
          if (!cancelled) {
            const active = Boolean(data.syncing);
            setSyncing(active);
            if (active || wasSyncing.current) setSyncTick((tick) => tick + 1);
            wasSyncing.current = active;
          }
        }
      } catch {
        // ignore status polling errors
      }
      if (!cancelled) timer = window.setTimeout(checkSync, 2000);
    };
    checkSync();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  const handleNextPage = () => setPage((prev) => prev + 1);
  const handlePrevPage = () => setPage((prev) => Math.max(0, prev - 1));

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setPage(0);
  };

  return {
    triggers,
    loading,
    syncing,
    searchTerm,
    selectedTrigger,
    setSelectedTrigger,
    page,
    size,
    handleNextPage,
    handlePrevPage,
    handleSearchChange
  };
};
