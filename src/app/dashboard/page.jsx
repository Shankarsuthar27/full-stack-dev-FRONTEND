'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpDown,
  Filter,
  Menu,
  Moon,
  Search,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { AuthGuard } from '@/components/AuthGuard';
import { ConfirmModal } from '@/components/ConfirmModal';
import { EmptyState } from '@/components/EmptyState';
import { QuickAdd } from '@/components/QuickAdd';
import { Sidebar } from '@/components/Sidebar';
import { TaskItem } from '@/components/TaskItem';
import { TaskSkeleton } from '@/components/TaskSkeleton';
import { ToastContainer } from '@/components/Toast';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import {
  clearCompletedTasks,
  createList,
  createTask,
  deleteList,
  deleteTask,
  fetchLists,
  fetchTasks,
  updateList,
  updateTask,
} from '@/lib/api';

const VIEW_TITLES = {
  all: 'All Tasks',
  today: 'Today',
  upcoming: 'Upcoming',
  overdue: 'Overdue',
  completed: 'Completed',
};

function DashboardContent() {
  const { user, logout, getIdToken } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeView, setActiveView] = useState('all');
  const [activeListId, setActiveListId] = useState(null);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sortBy, setSortBy] = useState('order');

  const [lists, setLists] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [counts, setCounts] = useState({
    all: 0,
    today: 0,
    upcoming: 0,
    overdue: 0,
    completed: 0,
    byList: {},
  });
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [toasts, setToasts] = useState([]);

  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [listToDelete, setListToDelete] = useState(null);

  const searchInputRef = useRef(null);
  const quickAddInputRef = useRef(null);

  const pushToast = useCallback((message, type = 'error') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Global keyboard shortcuts: '/' for search, 'n' for quick-add
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase();
      const isEditing =
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        document.activeElement?.isContentEditable;

      if (e.key === 'Escape' && isEditing) {
        document.activeElement.blur();
        return;
      }

      if (isEditing || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        quickAddInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const loadLists = useCallback(async () => {
    try {
      const data = await fetchLists(getIdToken);
      setLists(data.lists || []);
    } catch (err) {
      pushToast(err.message || 'Failed to load lists.');
    }
  }, [getIdToken, pushToast]);

  const loadTasks = useCallback(async () => {
    setLoadingTasks(true);
    try {
      const data = await fetchTasks(getIdToken, {
        view: activeListId ? undefined : activeView,
        listId: activeListId || undefined,
        priority: priorityFilter || undefined,
        q: debouncedQuery || undefined,
        sort: sortBy,
      });
      setTasks(data.tasks || []);
      if (data.counts) {
        setCounts(data.counts);
      }
    } catch (err) {
      pushToast(err.message || 'Failed to load tasks.');
    } finally {
      setLoadingTasks(false);
    }
  }, [
    getIdToken,
    activeListId,
    activeView,
    priorityFilter,
    debouncedQuery,
    sortBy,
    pushToast,
  ]);

  useEffect(() => {
    loadLists();
  }, [loadLists]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const activeList = useMemo(
    () => lists.find((l) => l.id === activeListId) || null,
    [lists, activeListId]
  );

  const todayIsoDate = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }, []);

  // Task handlers with optimistic UI + rollback
  const handleAddTask = async (payload) => {
    const tempId = `temp-${Date.now()}`;
    const now = new Date().toISOString();
    const optimisticTask = {
      id: tempId,
      title: payload.title,
      notes: '',
      completed: false,
      priority: payload.priority || 'medium',
      dueDate: payload.dueDate || null,
      listId: payload.listId,
      subtasks: [],
      order: Date.now(),
      createdAt: now,
      updatedAt: now,
    };

    const prevTasks = tasks;
    const prevCounts = counts;

    if (activeView !== 'completed') {
      setTasks((curr) => [optimisticTask, ...curr]);
    }
    setCounts((curr) => ({
      ...curr,
      all: curr.all + 1,
      byList: payload.listId
        ? {
            ...curr.byList,
            [payload.listId]: (curr.byList[payload.listId] || 0) + 1,
          }
        : curr.byList,
    }));

    try {
      const { task } = await createTask(getIdToken, payload);
      setTasks((curr) => curr.map((t) => (t.id === tempId ? task : t)));
      loadTasks();
    } catch (err) {
      setTasks(prevTasks);
      setCounts(prevCounts);
      pushToast(err.message || 'Could not create task. Changes reverted.');
    }
  };

  const handleToggleTask = async (task) => {
    const nextCompleted = !task.completed;
    const prevTasks = tasks;
    const prevCounts = counts;

    setTasks((curr) => {
      // Remove from current view if view filters by completion state
      if (
        (activeView === 'completed' && !nextCompleted) ||
        (activeView !== 'completed' && nextCompleted)
      ) {
        return curr.filter((t) => t.id !== task.id);
      }
      return curr.map((t) =>
        t.id === task.id ? { ...t, completed: nextCompleted } : t
      );
    });

    try {
      await updateTask(getIdToken, task.id, { completed: nextCompleted });
      loadTasks();
    } catch (err) {
      setTasks(prevTasks);
      setCounts(prevCounts);
      pushToast(err.message || 'Could not update task. Changes reverted.');
    }
  };

  const handleUpdateTask = async (id, updates) => {
    const prevTasks = tasks;
    setTasks((curr) =>
      curr.map((t) => (t.id === id ? { ...t, ...updates } : t))
    );

    try {
      const { task } = await updateTask(getIdToken, id, updates);
      setTasks((curr) => curr.map((t) => (t.id === id ? task : t)));
      if (updates.dueDate !== undefined || updates.listId !== undefined) {
        loadTasks();
      }
    } catch (err) {
      setTasks(prevTasks);
      pushToast(err.message || 'Could not save task changes. Reverted.');
    }
  };

  const handleDeleteTask = async (id) => {
    const prevTasks = tasks;
    const prevCounts = counts;
    setTasks((curr) => curr.filter((t) => t.id !== id));

    try {
      await deleteTask(getIdToken, id);
      loadTasks();
    } catch (err) {
      setTasks(prevTasks);
      setCounts(prevCounts);
      pushToast(err.message || 'Could not delete task. Changes reverted.');
    }
  };

  const handleClearCompleted = async () => {
    setConfirmClearOpen(false);
    const prevTasks = tasks;
    const prevCounts = counts;

    setTasks([]);
    setCounts((curr) => ({ ...curr, completed: 0 }));

    try {
      const { deletedCount } = await clearCompletedTasks(getIdToken);
      pushToast(`Cleared ${deletedCount} completed task(s).`, 'success');
      loadTasks();
    } catch (err) {
      setTasks(prevTasks);
      setCounts(prevCounts);
      pushToast(err.message || 'Failed to clear completed tasks.');
    }
  };

  // List handlers
  const handleCreateList = async (payload) => {
    try {
      const { list } = await createList(getIdToken, payload);
      setLists((curr) => [...curr, list]);
      pushToast(`List "${list.name}" created.`, 'success');
    } catch (err) {
      pushToast(err.message || 'Failed to create list.');
    }
  };

  const handleUpdateList = async (id, payload) => {
    const prevLists = lists;
    setLists((curr) =>
      curr.map((l) => (l.id === id ? { ...l, ...payload } : l))
    );
    try {
      const { list } = await updateList(getIdToken, id, payload);
      setLists((curr) => curr.map((l) => (l.id === id ? list : l)));
    } catch (err) {
      setLists(prevLists);
      pushToast(err.message || 'Failed to update list.');
    }
  };

  const handleConfirmDeleteList = async () => {
    if (!listToDelete) return;
    const target = listToDelete;
    setListToDelete(null);

    const prevLists = lists;
    setLists((curr) => curr.filter((l) => l.id !== target.id));
    if (activeListId === target.id) {
      setActiveListId(null);
      setActiveView('all');
    }

    try {
      await deleteList(getIdToken, target.id);
      pushToast(`Deleted "${target.name}". Tasks moved to Inbox.`, 'success');
      loadTasks();
    } catch (err) {
      setLists(prevLists);
      pushToast(err.message || 'Failed to delete list.');
    }
  };

  const headerTitle = activeList
    ? activeList.name
    : VIEW_TITLES[activeView] || 'All Tasks';

  return (
    <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeView={activeView}
        activeListId={activeListId}
        onSelectView={(view) => {
          setActiveListId(null);
          setActiveView(view);
        }}
        onSelectList={(id) => {
          setActiveListId(id);
        }}
        lists={lists}
        counts={counts}
        onCreateList={handleCreateList}
        onUpdateList={handleUpdateList}
        onDeleteList={(list) => setListToDelete(list)}
        user={user}
        onLogout={logout}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-zinc-200 bg-white/95 px-4 backdrop-blur sm:px-6 dark:border-zinc-800 dark:bg-zinc-900/95">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg border border-zinc-200 p-1.5 text-zinc-600 hover:bg-zinc-100 lg:hidden dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h1 className="truncate text-base font-semibold text-zinc-900 dark:text-zinc-100">
              {headerTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {!activeListId && activeView === 'completed' && tasks.length > 0 && (
              <button
                type="button"
                onClick={() => setConfirmClearOpen(true)}
                className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/60 dark:text-red-300 dark:hover:bg-red-950"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Clear Completed</span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className="rounded-lg border border-zinc-200 p-1.5 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </header>

        {/* Main workspace */}
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:px-6 space-y-5">
          {/* Search, Priority Filter, Sort */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder='Search tasks... (press "/")'
                aria-label="Search tasks"
                className="w-full rounded-lg border border-zinc-200 bg-white py-2 pl-8 pr-8 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                <Filter className="h-3.5 w-3.5 text-zinc-400" />
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  aria-label="Filter by priority"
                  className="bg-transparent focus:outline-none dark:bg-zinc-900"
                >
                  <option value="">All priorities</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </label>

              <label className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                <ArrowUpDown className="h-3.5 w-3.5 text-zinc-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort tasks"
                  className="bg-transparent focus:outline-none dark:bg-zinc-900"
                >
                  <option value="order">Manual order</option>
                  <option value="dueDate">Due date</option>
                  <option value="priority">Priority</option>
                  <option value="createdAt">Created date</option>
                </select>
              </label>
            </div>
          </div>

          {/* Quick-add (hidden in Completed view) */}
          {(activeListId || activeView !== 'completed') && (
            <QuickAdd
              inputRef={quickAddInputRef}
              lists={lists}
              defaultListId={activeListId}
              defaultDueDate={!activeListId && activeView === 'today' ? todayIsoDate : ''}
              onAdd={handleAddTask}
            />
          )}

          {/* Task list */}
          {loadingTasks ? (
            <TaskSkeleton />
          ) : tasks.length === 0 ? (
            <EmptyState
              view={activeView}
              hasSearchOrFilter={Boolean(debouncedQuery || priorityFilter)}
              listName={activeList?.name}
            />
          ) : (
            <div className="space-y-2.5">
              {tasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  lists={lists}
                  onToggle={handleToggleTask}
                  onUpdate={handleUpdateTask}
                  onDelete={handleDeleteTask}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      <ConfirmModal
        open={confirmClearOpen}
        title="Clear completed tasks?"
        description="This will permanently delete all completed tasks. This action cannot be undone."
        confirmLabel="Clear all"
        destructive
        onConfirm={handleClearCompleted}
        onCancel={() => setConfirmClearOpen(false)}
      />

      <ConfirmModal
        open={Boolean(listToDelete)}
        title={`Delete "${listToDelete?.name}"?`}
        description="All tasks in this list will be moved to your Inbox."
        confirmLabel="Delete list"
        destructive
        onConfirm={handleConfirmDeleteList}
        onCancel={() => setListToDelete(null)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <AuthGuard>
      <DashboardContent />
    </AuthGuard>
  );
}
