import {
  AlertTriangle,
  Calendar,
  CalendarClock,
  CheckCircle2,
  Inbox,
  Search,
} from 'lucide-react';

const EMPTY_CONFIG = {
  all: {
    icon: Inbox,
    title: 'All clear',
    description: 'You have no active tasks. Add one above or press "n" to get started.',
  },
  today: {
    icon: Calendar,
    title: 'Nothing due today',
    description: 'Enjoy the breathing room, or schedule a task for today.',
  },
  upcoming: {
    icon: CalendarClock,
    title: 'No upcoming tasks',
    description: 'Tasks with future due dates will appear here.',
  },
  overdue: {
    icon: AlertTriangle,
    title: 'No overdue tasks',
    description: 'You are completely caught up on deadlines.',
  },
  completed: {
    icon: CheckCircle2,
    title: 'No completed tasks yet',
    description: 'Finished tasks will appear here for review.',
  },
  search: {
    icon: Search,
    title: 'No matching tasks',
    description: 'Try adjusting your search query or priority filter.',
  },
};

export function EmptyState({ view, hasSearchOrFilter, listName }) {
  const key = hasSearchOrFilter ? 'search' : view || 'all';
  const config = EMPTY_CONFIG[key] || EMPTY_CONFIG.all;
  const Icon = config.icon;

  const title =
    !hasSearchOrFilter && listName ? `No tasks in ${listName}` : config.title;

  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 bg-white/50 px-6 py-14 text-center dark:border-zinc-800 dark:bg-zinc-900/30">
      <div className="flex h-11 w-11 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-3.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
        {title}
      </h3>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
        {config.description}
      </p>
    </div>
  );
}
