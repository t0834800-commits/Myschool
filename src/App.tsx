import { useState } from 'react';
import Header from '@/components/Header';
import QuestionBank from '@/components/QuestionBank';
import LecturePlayer from '@/components/LecturePlayer';
import { useDarkMode } from '@/hooks/useDarkMode';
import { useSubjects } from '@/hooks/useSubjects';

function App() {
  const { dark, toggle } = useDarkMode();
  const [activeTab, setActiveTab] = useState<'questions' | 'lectures'>('questions');
  const { subjects } = useSubjects();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <Header
        dark={dark}
        onToggleTheme={toggle}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      <main>
        {activeTab === 'questions' ? (
          <QuestionBank subjects={subjects} />
        ) : (
          <LecturePlayer subjects={subjects} />
        )}
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 py-6 mt-8">
        <p className="text-center text-xs text-slate-400 dark:text-slate-500">
          السادس العلمي برو — منصة تعليمية لطلاب السادس العلمي
        </p>
      </footer>
    </div>
  );
}

export default App;
