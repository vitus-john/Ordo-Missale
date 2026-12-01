import React, { useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { DailyIntention, IntentionCategory } from '../types/sacristy';

interface DailyIntentionsProps {
  isoDate: string;
  intentions: DailyIntention[];
  onAddIntention: (intention: DailyIntention) => void;
  onToggleIntention: (id: string) => void;
  onDeleteIntention: (id: string) => void;
}

const CATEGORIES: IntentionCategory[] = [
  'Living',
  'Deceased',
  'Thanksgiving',
  'Parish',
];

export const DailyIntentions: React.FC<DailyIntentionsProps> = ({
  isoDate,
  intentions,
  onAddIntention,
  onToggleIntention,
  onDeleteIntention,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<IntentionCategory>('Living');
  const [massTime, setMassTime] = useState('8:00 AM');

  const dayIntentions = intentions.filter((item) => item.isoDate === isoDate);
  const offeredCount = dayIntentions.filter((i) => i.completed).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    const id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${isoDate}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    onAddIntention({
      id,
      isoDate,
      title: trimmed,
      category,
      massTime: massTime.trim() || 'Daily Mass',
      completed: false,
    });
    setTitle('');
  };

  return (
    <section
      aria-label="Daily Mass Intentions"
      className="bg-[#F4EFE6]/70 border border-[#E3DBCE] rounded-xl p-5 space-y-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#E3DBCE]">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
            Daily Intentions
          </h2>
          <p className="text-xs text-[#57534E]">
            Track Mass intentions &amp; prayers for {isoDate}
          </p>
        </div>
        <span className="text-xs font-medium text-[#57534E] tabular-nums">
          {offeredCount} / {dayIntentions.length} offered
        </span>
      </div>

      {/* Add Intention Form */}
      <form onSubmit={handleSubmit} className="space-y-2.5">
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. For the repose of the soul of..."
            aria-label="Mass intention"
            className="flex-1 rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] px-3.5 py-2 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1C1917]/20"
          />
          <input
            type="text"
            value={massTime}
            onChange={(e) => setMassTime(e.target.value)}
            placeholder="Mass time"
            aria-label="Mass time"
            className="w-full sm:w-28 rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] px-3 py-2 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1C1917]/20"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="group"
            aria-label="Intention category"
            className="inline-flex flex-wrap gap-1"
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                aria-pressed={category === cat}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                  category === cat
                    ? 'bg-[#1C1917] text-[#FBF9F5] border-[#1C1917]'
                    : 'bg-[#FBF9F5] text-[#44403C] border-[#E3DBCE] hover:bg-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={!title.trim()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-[#1C1917] text-[#FBF9F5] hover:bg-[#292524] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Intention</span>
          </button>
        </div>
      </form>

      {/* Intentions List */}
      {dayIntentions.length === 0 ? (
        <p className="text-xs text-[#57534E] pt-1">
          No Mass intentions recorded for this date yet.
        </p>
      ) : (
        <ul className="divide-y divide-[#E3DBCE] border border-[#E3DBCE] rounded-lg bg-[#FBF9F5]">
          {dayIntentions.map((item) => (
            <li
              key={item.id}
              className="px-3.5 py-3 flex items-start justify-between gap-3"
            >
              <button
                type="button"
                onClick={() => onToggleIntention(item.id)}
                aria-pressed={item.completed}
                aria-label={`Mark intention "${item.title}" as ${
                  item.completed ? 'not offered' : 'offered'
                }`}
                className="flex items-start gap-3 text-left flex-1 min-w-0"
              >
                <span
                  className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                    item.completed
                      ? 'bg-[#1C1917] border-[#1C1917] text-[#FBF9F5]'
                      : 'bg-white border-[#D6CEBE] text-transparent'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                </span>
                <div className="min-w-0">
                  <p
                    className={`text-sm font-medium leading-snug ${
                      item.completed
                        ? 'line-through text-[#78716C]'
                        : 'text-[#1C1917]'
                    }`}
                  >
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#57534E] tabular-nums">
                    {item.category} · {item.massTime || 'Daily Mass'}
                    {item.completed ? ' · Offered' : ''}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onDeleteIntention(item.id)}
                aria-label={`Remove intention "${item.title}"`}
                className="p-1.5 text-[#78716C] hover:text-[#991B1B] rounded-md transition-colors shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
