import { useEffect, useMemo, useState } from 'react';
import { Loader2, MonitorPlay, ShieldCheck, User } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Lecture, Subject, Teacher } from '@/lib/types';

export default function LecturePlayer({ subjects }: { subjects: Subject[] }) {
  const [lectures, setLectures] = useState<Lecture[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [subjectFilter, setSubjectFilter] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      supabase
        .from('lectures')
        .select('*')
        .order('order_index', { ascending: true }),
      supabase.from('teachers').select('*'),
    ]).then(([lecturesRes, teachersRes]) => {
      if (lecturesRes.error || teachersRes.error) {
        setError('تعذر تحميل المحاضرات');
      } else {
        setLectures(lecturesRes.data ?? []);
        setTeachers(teachersRes.data ?? []);
        const first = lecturesRes.data?.[0]?.id ?? null;
        setSelectedId(first);
      }
      setLoading(false);
    });
  }, []);

  const teacherById = useMemo(
    () => Object.fromEntries(teachers.map((t) => [t.id, t])),
    [teachers]
  );
  const subjectById = useMemo(
    () => Object.fromEntries(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  const filtered = subjectFilter
    ? lectures.filter((l) => l.subject_id === subjectFilter)
    : lectures;

  const selected = lectures.find((l) => l.id === selectedId) ?? null;

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center text-rose-600 dark:text-rose-400 font-semibold">
        {error}
      </div>
    );
  }

  return (
    <section className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            مشغل المحاضرات المُقيّد
            <ShieldCheck className="w-5 h-5 text-accent-600" />
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            محاضرات الأساتذة العراقيين المعتمدين حصراً — لا يُعرض أي محتوى خارجي
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSubjectFilter(null)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
              subjectFilter === null
                ? 'bg-primary-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            الكل
          </button>
          {subjects.map((s) => (
            <button
              key={s.id}
              onClick={() => setSubjectFilter(s.id === subjectFilter ? null : s.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                subjectFilter === s.id
                  ? 'bg-primary-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {selected ? (
            <div>
              <div className="rounded-2xl overflow-hidden shadow-lg bg-black aspect-video">
                <iframe
                  key={selected.id}
                  src={`https://www.youtube-nocookie.com/embed/${selected.youtube_id}?rel=0&modestbranding=1`}
                  title={selected.title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              <div className="mt-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {selected.title}
                </h3>
                {selected.description && (
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {selected.description}
                  </p>
                )}
                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-50 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300 font-semibold">
                    <User className="w-3.5 h-3.5" />
                    {teacherById[selected.teacher_id]?.name ?? 'أستاذ معتمد'}
                  </span>
                  <span className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
                    {subjectById[selected.subject_id]?.name ?? '—'}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent-50 text-accent-700 dark:bg-accent-900/40 dark:text-accent-300 font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    محتوى معتمد
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 py-24 text-center text-slate-500 dark:text-slate-400">
              <MonitorPlay className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p className="font-semibold">لا توجد محاضرات متاحة بعد</p>
            </div>
          )}
        </div>

        <aside className="space-y-3">
          <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 px-1">
            قائمة المحاضرات ({filtered.length})
          </h3>
          {filtered.length === 0 && (
            <p className="text-sm text-slate-400 px-1">لا توجد محاضرات في هذه المادة</p>
          )}
          {filtered.map((lecture) => {
            const active = lecture.id === selectedId;
            return (
              <button
                key={lecture.id}
                onClick={() => setSelectedId(lecture.id)}
                className={`w-full text-right rounded-2xl border p-4 transition-all ${
                  active
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-950/40 shadow-sm'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-primary-300 hover:shadow-sm'
                }`}
              >
                <p
                  className={`text-sm font-bold leading-relaxed ${
                    active
                      ? 'text-primary-700 dark:text-primary-300'
                      : 'text-slate-800 dark:text-slate-100'
                  }`}
                >
                  {lecture.title}
                </p>
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                  {teacherById[lecture.teacher_id]?.name ?? 'أستاذ معتمد'} ·{' '}
                  {subjectById[lecture.subject_id]?.name ?? '—'}
                </p>
              </button>
            );
          })}
        </aside>
      </div>
    </section>
  );
}
