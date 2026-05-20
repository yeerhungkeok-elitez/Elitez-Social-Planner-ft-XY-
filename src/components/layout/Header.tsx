'use client';

import { usePathname } from 'next/navigation';
import { Menu, Bell } from 'lucide-react';

const pageTitles: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Dashboard',
    description: 'All your content drafts in one place',
  },
  '/ideas': {
    title: 'Idea Generator',
    description: 'Generate strategic content angles with AI',
  },
  '/draft': {
    title: 'Draft Generator',
    description: 'Turn your angle into three ready-to-edit drafts',
  },
  '/brand-brain': {
    title: 'Brand Brain',
    description: 'Elitez knowledge base, tone guide, and messaging',
  },
  '/calendar': {
    title: 'Content Calendar',
    description: 'Plan and schedule your content pipeline',
  },
  '/connectors': {
    title: 'Social Connectors',
    description: 'Manage platform integrations and publishing',
  },
};

interface HeaderProps {
  onMenuClick: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
  const pathname = usePathname();

  const isEditor = pathname.startsWith('/editor/');
  const meta = isEditor
    ? { title: 'Content Editor', description: 'Edit, refine, and approve your draft' }
    : pageTitles[pathname] || { title: 'Content Studio', description: '' };

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center px-4 lg:px-6 gap-4 shrink-0">
      <button
        onClick={onMenuClick}
        className="lg:hidden text-slate-500 hover:text-slate-900 p-1.5 rounded-md hover:bg-slate-100"
      >
        <Menu className="w-5 h-5" />
      </button>

      <div className="flex-1 min-w-0">
        <h1 className="text-base font-semibold text-slate-900 leading-tight truncate">
          {meta.title}
        </h1>
        {meta.description && (
          <p className="text-xs text-slate-500 leading-tight hidden sm:block">
            {meta.description}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button className="relative p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
          <Bell className="w-4 h-4" />
        </button>
        <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-semibold">
          EL
        </div>
      </div>
    </header>
  );
}
