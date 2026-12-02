import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import { useId, useState } from 'react';

import { Select } from '@/components/ui/Select';
import {
  EDITOR_FONT_SIZES,
  EDITOR_FONT_SIZE_LABELS,
  EDITOR_TAB_SIZES,
  EDITOR_TAB_SIZE_LABELS,
  EDITOR_WORD_WRAP_LABELS,
} from '@/lib/editor-preferences';
import type { EditorPreferences, EditorTabSize, EditorWordWrap } from '@/lib/editor-preferences';
import { cn } from '@/lib/utils';

export interface EditorSettingsProps {
  preferences: EditorPreferences;
  onChange: (preferences: EditorPreferences) => void;
}

/**
 * In-place editor preferences for the Coding Lab.
 *
 * Kept as a disclosure inside the solution card instead of a separate settings
 * screen: these choices only affect the editor directly below them. Every value
 * is applied immediately and written to localStorage by the caller.
 */
export function EditorSettings({ preferences, onChange }: EditorSettingsProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className="border-b border-line bg-surface-sunken/40">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          'flex min-h-11 w-full items-center justify-between gap-3 px-4 text-xs font-medium text-muted transition-colors duration-150',
          'hover:text-ice focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-void',
        )}
      >
        <span className="flex min-w-0 items-center gap-2">
          <SlidersHorizontal aria-hidden="true" className="size-3.5 shrink-0" />
          <span>Editor settings</span>
          <span className="truncate text-muted-dim">Font size, wrap and indentation — saved in this browser</span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn('size-4 shrink-0 transition-transform duration-150', open && 'rotate-180')}
        />
      </button>

      {open ? (
        <div id={panelId} className="grid gap-3 border-t border-line/70 px-4 py-3 sm:grid-cols-3">
          <Select
            label="Font size"
            value={String(preferences.fontSize)}
            onChange={(event) =>
              onChange({
                ...preferences,
                fontSize: Number(event.target.value) as EditorPreferences['fontSize'],
              })
            }
            options={EDITOR_FONT_SIZES.map((size) => ({ value: String(size), label: EDITOR_FONT_SIZE_LABELS[size] }))}
          />
          <Select
            label="Word wrap"
            value={preferences.wordWrap}
            onChange={(event) => onChange({ ...preferences, wordWrap: event.target.value as EditorWordWrap })}
            options={(Object.keys(EDITOR_WORD_WRAP_LABELS) as EditorWordWrap[]).map((value) => ({
              value,
              label: EDITOR_WORD_WRAP_LABELS[value],
            }))}
          />
          <Select
            label="Tab size"
            value={String(preferences.tabSize)}
            onChange={(event) =>
              onChange({ ...preferences, tabSize: Number(event.target.value) as EditorTabSize })
            }
            options={EDITOR_TAB_SIZES.map((size) => ({ value: String(size), label: EDITOR_TAB_SIZE_LABELS[size] }))}
          />
        </div>
      ) : null}
    </div>
  );
}
