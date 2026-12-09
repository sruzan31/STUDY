import { useEffect, useState } from 'react';
import { supabase, supabaseConfigured, supabaseSetupMessage } from './supabase.js';

export function usePublicRecords(table, {
  fields = '*',
  orderBy = 'updated_at',
  ascending = false,
  limit = 200,
} = {}) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    if (!supabaseConfigured || !supabase) {
      setRecords([]);
      setError(supabaseSetupMessage);
      setLoading(false);
      return () => { active = false; };
    }

    setLoading(true);
    setError('');
    const load = async () => {
      const { data, error: queryError } = await supabase
        .from(table)
        .select(fields)
        .order(orderBy, { ascending })
        .limit(limit);
      if (!active) return;
      if (queryError) {
        setError(queryError.message);
        setRecords([]);
      } else {
        setRecords(data || []);
      }
      setLoading(false);
    };
    load().catch((queryError) => {
      if (!active) return;
      setError(queryError instanceof Error ? queryError.message : 'Unable to load sourced records.');
      setRecords([]);
      setLoading(false);
    });

    return () => { active = false; };
  }, [table, fields, orderBy, ascending, limit]);

  return { records, loading, error };
}
