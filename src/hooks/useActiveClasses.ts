import { useState, useEffect, useCallback, useRef } from 'react';
import type { ApexClass } from '../types';

export const useActiveClasses = () => {
  const [classes, setClasses] = useState<ApexClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState<ApexClass | null>(null);
  const [page, setPage] = useState<number>(0);
  const [size] = useState<number>(10);
  const [syncing, setSyncing] = useState(false);
  const [syncTick, setSyncTick] = useState(0);
  const wasSyncing = useRef(false);

  const fetchClasses = useCallback(async () => {
    setLoading(true);
    try {
      let url = `/api/sfdc/metadata/classes/db?page=${page}&size=${size}`;
      if (searchTerm) {
        url += `&name=${encodeURIComponent(searchTerm)}`;
      }
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch classes');
      const data = await response.json();
      setClasses(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, size, searchTerm, syncTick]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchClasses();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchClasses]);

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
    classes,
    loading,
    syncing,
    searchTerm,
    selectedClass,
    setSelectedClass,
    page,
    size,
    handleNextPage,
    handlePrevPage,
    handleSearchChange
  };
};
