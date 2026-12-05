import { useEffect, useMemo, useState } from 'react';
import { BookOpen, ChevronDown, Loader2, Search, SlidersHorizontal } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Question, QuestionFilters, Subject } from '@/lib/types';

const PAGE_SIZE = 10;

const YEARS = ['الكل', ...Array.from({ length: 27 }, (_, i) => String(2026 - i))];
const ATTEMPTS = ['الكل', 'الدورة الأولى', 'الدورة الثانية', 'الدورة الثالثة'];
const DIFFICULTIES = ['الكل', 'سهل', 'متوسط', 'صعب'];

function FilterSelect({
  value,
  onChange,
  options,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  label: string;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{label}</span>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-800 dark:text-slate-100 py-2.5 pr-3 pl-9 focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
      </div>
    </label>
  );
}

function QuestionCard({
  question,
  subject,
}: {
  question: Question;
  subject: Subject | undefined;
}) {
  const [open, setOpen] = useState(false);

  const difficultyColor =
    question.difficulty === 'سهل'
      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
      : question.difficulty === 'صعب'
        ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300'
        : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300';

  return (
    <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-primary-50 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300">
          {subject?.name ?? '—'}
        </span>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {question.year}
        </span>
        <span className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {question.attempt}
        </span>
        <span className="text-xs px-2.5 py-1 rounded-full bg-accent-50 text-accent-700 dark:bg-accent-900/40 dark:text-accent-300">
          {question.topic}
        </span>
        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${difficultyColor}`}>
          {question.difficulty}
        </span>
      </div>

      <p className="text-slate-800 dark:text-slate-100 leading-relaxed mb-4">
        {question.question_text}
      </p>

      {question.answer_text && (
        <div>
          <button
            onClick={() => setOpen((o) => !o)}
            className="text-sm font-bold text-primary-600 dark:text-primary-400 hover:text-primary-700 transition-colors"
          >
            {open ? 'إخفاء الإجابة النموذجية' : 'عرض الإجابة النموذجية'}
          </button>
          {open && (
            <div className="mt-3 rounded-xl bg-accent-50 dark:bg-accent-950/40 border border-accent-200 dark:border-accent-800 p-4 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {question.answer_text}
            </div>
          )}
        </div>
      )}
    </article>
  );
}

export default function QuestionBank({ subjects }: { subjects: Subject[] }) {
  const [filters, setFilters] = useState<QuestionFilters>({
    subjectId: null,
    year: 'الكل',
    attempt: 'الكل',
    topic: '',
    difficulty: 'الكل',
    search: '',
  });
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [topics, setTopics] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(true);

  useEffect(() => {
    setLoading(true);
    let query = supabase
      .from('questions')
      .select('*', { count: 'exact' })
      .order('year', { ascending: false });

    if (filters.subjectId) query = query.eq('subject_id', filters.subjectId);
    if (filters.year !== 'الكل') query = query.eq('year', Number(filters.year));
    if (filters.attempt !== 'الكل') query = query.eq('attempt', filters.attempt);
    if (filters.difficulty !== 'الكل') query = query.eq('difficulty', filters.difficulty);
    if (filters.topic) query = query.eq('topic', filters.topic);
    if (filters.search) query = query.ilike('question_text', `%${filters.search}%`);

    query = query.range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

    query.then(({ data }) => {
      setQuestions(data ?? []);
      setLoading(false);
    });
  }, [filters, page]);

  useEffect(() => {
    const q = supabase.from('questions').select('topic').order('topic');
    q.then(({ data }) => {
      const unique = Array.from(new Set((data ?? []).map((r) => r.topic)));
      setTopics(['الكل', ...unique]);
    });
  }, []);

  useEffect(() => {
    setPage(1);
  }, [filters]);

  const subjectById = useMemo(
    () => Object.fromEntries(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  const setFilter = (patch: Partial<QuestionFilters>) =>
    setFilters((f) => ({ ...f, ...patch }));

  return (
    <section className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          المستودع الوزاري الذكي
        </h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          أرشيف أسئلة وأجوبة الوزارية للفروع العلمية من 2000 إلى 2026
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 md:p-5 mb-6 shadow-sm">
        <div className="flex gap-2 mb-4">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilter({ search: e.target.value })}
              placeholder="ابحث في نص السؤال..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 py-2.5 pr-10 pl-3 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <button
            onClick={() => setShowFilters((s) => !s)}
            className="shrink-0 inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-3 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span className="hidden md:inline">تصفية</span>
          </button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <FilterSelect
              label="المادة"
              value={filters.subjectId ?? ''}
              onChange={(v) => setFilter({ subjectId: v || null })}
              options={[
                { value: '', label: 'الكل' },
                ...subjects.map((s) => ({ value: s.id, label: s.name })),
              ]}
            />
            <FilterSelect
              label="السنة"
              value={filters.year}
              onChange={(v) => setFilter({ year: v })}
              options={YEARS.map((y) => ({ value: y, label: y }))}
            />
            <FilterSelect
              label="الدورة"
              value={filters.attempt}
              onChange={(v) => setFilter({ attempt: v })}
              options={ATTEMPTS.map((a) => ({ value: a, label: a }))}
            />
            <FilterSelect
              label="الموضوع"
              value={filters.topic || 'الكل'}
              onChange={(v) => setFilter({ topic: v === 'الكل' ? '' : v })}
              options={topics.map((t) => ({ value: t, label: t }))}
            />
            <FilterSelect
              label="الصعوبة"
              value={filters.difficulty}
              onChange={(v) => setFilter({ difficulty: v })}
              options={DIFFICULTIES.map((d) => ({ value: d, label: d }))}
            />
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
        </div>
      ) : questions.length === 0 ? (
        <div className="text-center py-16 text-slate-500 dark:text-slate-400">
          <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="font-semibold">لا توجد نتائج مطابقة</p>
          <p className="text-sm mt-1">جرّب تعديل عوامل التصفية أو كلمة البحث</p>
        </div>
      ) : (
        <div className="space-y-4">
          {questions.map((q) => (
            <QuestionCard key={q.id} question={q} subject={subjectById[q.subject_id]} />
          ))}
        </div>
      )}

      {!loading && questions.length > 0 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-4 py-2 rounded-xl text-sm font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            السابق
          </button>
          <span className="px-4 py-2 text-sm font-bold text-primary-600 dark:text-primary-400">
            صفحة {page}
          </span>
          <button
            disabled={questions.length < PAGE_SIZE}
            onClick={() => setPage((p) => p + 1)}
            className="px-4 py-2 rounded-xl text-sm font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            التالي
          </button>
        </div>
      )}
    </section>
  );
}
