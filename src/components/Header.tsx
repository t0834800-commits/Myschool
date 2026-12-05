import { GraduationCap, Moon, Sun } from 'lucide-react';

type Props = {
  dark: boolean;
  onToggleTheme: () => void;
  activeTab: 'questions' | 'lectures';
  onTabChange: (tab: 'questions' | 'lectures') => void;
};

export default function Header({ dark, onToggleTheme, activeTab, onTabChange }: Props) {
  const tabs = [
    { id: 'questions' as const, label: 'المستودع الوزاري' },
    { id: 'lectures' as const, label: 'المحاضرات' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-600 text-white flex items-center justify-center shadow-lg shadow-primary-600/30">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-slate-900 dark:text-white leading-tight">
              السادس العلمي برو
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              رفيق الطالب الموفق
            </p>
          </div>
        </div>

        <nav className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 rounded-xl p-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                activeTab === tab.id
                  ? 'bg-primary-600 text-white shadow'
                  : 'text-slate-600 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <button
          onClick={onToggleTheme}
          aria-label="تبديل الوضع الليلي"
          className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
      </div>
    </header>
  );
}
