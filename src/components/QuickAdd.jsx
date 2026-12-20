'use client';

import { useEffect, useState } from 'react';
import { Calendar, Flag, Folder, Plus } from 'lucide-react';

export function QuickAdd({ inputRef, lists, defaultListId, defaultDueDate, onAdd }) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState(defaultDueDate || '');
  const [listId, setListId] = useState(defaultListId || '');

  useEffect(() => {
    if (defaultListId) {
      setListId(defaultListId);
    } else if (lists.length > 0 && !listId) {
      const inbox = lists.find((l) => l.isDefault) || lists[0];
      setListId(inbox.id);
    }
  }, [defaultListId, lists, listId]);

  useEffect(() => {
    setDueDate(defaultDueDate || '');
  }, [defaultDueDate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    const targetList =
      listId || (lists.find((l) => l.isDefault) || lists[0])?.id || undefined;

    onAdd({
      title: trimmed,
      priority,
      dueDate: dueDate || null,
      listId: targetList,
    });

    setTitle('');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="flex items-center gap-2.5">
        <Plus className="h-4 w-4 shrink-0 text-zinc-400" />
        <input
          ref={inputRef}
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder='Add a task... (press "n" to focus, Enter to save)'
          aria-label="Quick add task title"
          maxLength={300}
          className="flex-1 bg-transparent text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
        />
        <button
          type="submit"
          disabled={!title.trim()}
          className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition-opacity hover:bg-zinc-800 disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Add
        </button>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-2.5 dark:border-zinc-800/80">
        {/* Priority */}
        <label className="flex items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
          <Flag className="h-3 w-3" />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            aria-label="New task priority"
            className="bg-transparent focus:outline-none dark:bg-zinc-950"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label>

        {/* Due Date */}
        <label className="flex items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
          <Calendar className="h-3 w-3" />
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            aria-label="New task due date"
            className="bg-transparent focus:outline-none"
          />
        </label>

        {/* List */}
        {lists.length > 0 && (
          <label className="flex items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
            <Folder className="h-3 w-3" />
            <select
              value={listId}
              onChange={(e) => setListId(e.target.value)}
              aria-label="New task list"
              className="bg-transparent focus:outline-none dark:bg-zinc-950"
            >
              {lists.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
    </form>
  );
}
