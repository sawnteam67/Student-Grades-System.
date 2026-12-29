import { RotateCcw } from 'lucide-react';

export type ActiveTab = 'calculator' | 'report' | 'code';

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onNewSession: () => void;
  isBusy: boolean;
  hasReport: boolean;
}

export function Header({
  activeTab,
  onTabChange,
  onNewSession,
  isBusy,
  hasReport,
}: HeaderProps) {
  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'calculator', label: 'الحاسبة' },
    { id: 'report', label: 'التقرير النهائي' },
    { id: 'code', label: 'كود Python' },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex items-center justify-between gap-4 py-3 md:gap-8 md:py-4">
          <button
            type="button"
            onClick={() => onTabChange('calculator')}
            className="font-display min-w-0 cursor-pointer truncate text-base font-bold tracking-tight text-slate-900 sm:text-lg"
          >
            نظام حساب درجات الطلاب
          </button>

          <nav
            aria-label="التنقل الرئيسي"
            className="hidden items-center gap-6 text-sm font-medium md:flex"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative cursor-pointer whitespace-nowrap shrink-0 py-1.5 transition-colors ${
                    isActive
                      ? 'font-semibold text-blue-700'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-blue-700"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={onNewSession}
              disabled={isBusy}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-blue-700 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:gap-2 sm:px-4 sm:text-sm"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
              <span>جلسة جديدة</span>
            </button>
          </div>
        </div>

        <nav
          aria-label="التنقل الرئيسي للجوال"
          className="grid grid-cols-3 border-t border-slate-100 text-xs font-medium md:hidden"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex min-h-[44px] cursor-pointer items-center justify-center whitespace-nowrap px-2 transition-colors ${
                  isActive
                    ? 'font-semibold text-blue-700'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <span
                    className="absolute inset-x-3 bottom-0 h-0.5 bg-blue-700"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
