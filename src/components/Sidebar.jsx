'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CalendarClock,
  Check,
  CheckCircle2,
  Inbox,
  Layers,
  LogOut,
  Moon,
  Pencil,
  Plus,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

const LIST_COLORS = [
  '#64748b',
  '#6366f1',
  '#0ea5e9',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#ec4899',
];

const SMART_VIEWS = [
  { id: 'all', label: 'All', icon: Layers },
  { id: 'today', label: 'Today', icon: Calendar },
  { id: 'upcoming', label: 'Upcoming', icon: CalendarClock },
  { id: 'overdue', label: 'Overdue', icon: AlertTriangle },
  { id: 'completed', label: 'Completed', icon: CheckCircle2 },
];

export function Sidebar({
  open,
  onClose,
  activeView,
  activeListId,
  onSelectView,
  onSelectList,
  lists,
  counts,
  onCreateList,
  onUpdateList,
  onDeleteList,
  user,
  onLogout,
}) {
  const { theme, toggleTheme } = useTheme();
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState('#6366f1');

  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState('#6366f1');

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    await onCreateList({ name: trimmed, color: newColor });
    setNewName('');
    setNewColor('#6366f1');
    setCreating(false);
  };

  const startEditing = (list) => {
    setEditingId(list.id);
    setEditName(list.name);
    setEditColor(list.color || '#6366f1');
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const trimmed = editName.trim();
    if (!trimmed || !editingId) return;
    await onUpdateList(editingId, { name: trimmed, color: editColor });
    setEditingId(null);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col border-r border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      {/* Brand header */}
      <div className="flex h-14 items-center justify-between border-b border-zinc-200 px-4 dark:border-zinc-800">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-900 text-white dark:border-zinc-700 dark:bg-zinc-100 dark:text-zinc-900">
            <Check className="h-4 w-4" strokeWidth={2.5} />
          </div>
          <span className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Taskflow
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 lg:hidden dark:text-zinc-400 dark:hover:bg-zinc-800"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {/* Smart Views */}
        <div>
          <p className="px-2.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Views
          </p>
          <nav className="mt-1.5 space-y-0.5" aria-label="Smart views">
            {SMART_VIEWS.map((view) => {
              const Icon = view.icon;
              const isActive = !activeListId && activeView === view.id;
              const count = counts?.[view.id] ?? 0;

              return (
                <button
                  key={view.id}
                  type="button"
                  onClick={() => {
                    onSelectView(view.id);
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100'
                      : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/60 dark:hover:text-zinc-100'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`h-4 w-4 ${
                        view.id === 'overdue' && count > 0
                          ? 'text-red-500'
                          : 'text-zinc-400 dark:text-zinc-500'
                      }`}
                    />
                    {view.label}
                  </span>
                  {count > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                        view.id === 'overdue'
                          ? 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400'
                          : 'text-zinc-400 dark:text-zinc-500'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Custom Lists */}
        <div>
          <div className="flex items-center justify-between px-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Lists
            </p>
            <button
              type="button"
              onClick={() => setCreating((prev) => !prev)}
              aria-label="Create new list"
              className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          {creating && (
            <form
              onSubmit={handleCreateSubmit}
              className="mt-2 rounded-lg border border-zinc-200 bg-zinc-50 p-2.5 dark:border-zinc-800 dark:bg-zinc-950"
            >
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="List name..."
                maxLength={50}
                autoFocus
                className="w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
              <div className="mt-2 flex items-center justify-between">
                <div className="flex items-center gap-1">
                  {LIST_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNewColor(c)}
                      aria-label={`Select color ${c}`}
                      className={`h-4 w-4 rounded-full border transition-transform ${
                        newColor === c
                          ? 'scale-110 border-zinc-900 dark:border-white'
                          : 'border-transparent'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setCreating(false)}
                    className="rounded px-2 py-1 text-[11px] text-zinc-500 hover:bg-zinc-200/70 dark:hover:bg-zinc-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded bg-zinc-900 px-2 py-1 text-[11px] font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
                  >
                    Add
                  </button>
                </div>
              </div>
            </form>
          )}

          <nav className="mt-1.5 space-y-0.5" aria-label="Custom lists">
            {lists.map((list) => {
              const isActive = activeListId === list.id;
              const listCount = counts?.byList?.[list.id] ?? 0;

              if (editingId === list.id) {
                return (
                  <form
                    key={list.id}
                    onSubmit={handleEditSubmit}
                    className="rounded-lg border border-zinc-200 bg-zinc-50 p-2 dark:border-zinc-800 dark:bg-zinc-950"
                  >
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      maxLength={50}
                      autoFocus
                      className="w-full rounded border border-zinc-200 bg-white px-2 py-1 text-xs text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                    />
                    <div className="mt-1.5 flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        {LIST_COLORS.map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setEditColor(c)}
                            aria-label={`Select color ${c}`}
                            className={`h-3.5 w-3.5 rounded-full border ${
                              editColor === c
                                ? 'scale-110 border-zinc-900 dark:border-white'
                                : 'border-transparent'
                            }`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded px-1.5 py-0.5 text-[11px] text-zinc-500 hover:bg-zinc-200/70 dark:hover:bg-zinc-800"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="rounded bg-zinc-900 px-1.5 py-0.5 text-[11px] font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  </form>
                );
              }

              return (
                <div
                  key={list.id}
                  className={`group flex items-center justify-between rounded-lg px-2.5 py-2 text-sm transition-colors ${
                    isActive
                      ? 'bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100'
                      : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/60 dark:hover:text-zinc-100'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectList(list.id);
                      onClose();
                    }}
                    className="flex flex-1 items-center gap-2.5 truncate text-left font-medium"
                  >
                    {list.isDefault ? (
                      <Inbox className="h-4 w-4 shrink-0 text-zinc-400 dark:text-zinc-500" />
                    ) : (
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: list.color || '#6366f1' }}
                      />
                    )}
                    <span className="truncate">{list.name}</span>
                  </button>

                  <div className="flex items-center gap-1">
                    {!list.isDefault && (
                      <div className="hidden items-center gap-0.5 group-hover:flex">
                        <button
                          type="button"
                          onClick={() => startEditing(list)}
                          aria-label={`Rename ${list.name}`}
                          className="rounded p-1 text-zinc-400 hover:bg-zinc-200/70 hover:text-zinc-700 dark:hover:bg-zinc-700 dark:hover:text-zinc-200"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteList(list)}
                          aria-label={`Delete ${list.name}`}
                          className="rounded p-1 text-zinc-400 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-950 dark:hover:text-red-400"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                    {listCount > 0 && (
                      <span className="rounded-full px-1.5 py-0.5 text-[11px] tabular-nums text-zinc-400 dark:text-zinc-500">
                        {listCount}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Footer: user + theme + logout */}
      <div className="border-t border-zinc-200 p-3 dark:border-zinc-800">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-zinc-900 dark:text-zinc-100">
              {user?.displayName || 'User'}
            </p>
            <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
              {user?.email}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className="rounded-lg border border-zinc-200 p-1.5 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={onLogout}
              aria-label="Log out"
              className="rounded-lg border border-zinc-200 p-1.5 text-zinc-600 hover:bg-zinc-100 hover:text-red-600 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-red-400"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-zinc-950/40"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-72 max-w-[85vw]">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
}
