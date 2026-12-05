import { useEffect, useState } from 'react';
import type { Subject } from '@/lib/types';
import { supabase } from '@/lib/supabase';

export function useSubjects() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from('subjects')
      .select('*')
      .order('name')
      .then(({ data, error: err }) => {
        if (err) setError('تعذر تحميل المواد الدراسية');
        else setSubjects(data ?? []);
        setLoading(false);
      });
  }, []);

  return { subjects, loading, error };
}

export function useQuestionCounts() {
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    supabase
      .from('questions')
      .select('subject_id')
      .then(({ data }) => {
        const map: Record<string, number> = {};
        for (const row of data ?? []) {
          map[row.subject_id] = (map[row.subject_id] ?? 0) + 1;
        }
        setCounts(map);
      });
  }, []);

  return counts;
}
