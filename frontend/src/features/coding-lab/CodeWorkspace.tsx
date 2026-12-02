import Editor, { loader } from '@monaco-editor/react';
import { AlertTriangle } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Textarea } from '@/components/ui/Textarea';
import { DEFAULT_EDITOR_PREFERENCES } from '@/lib/editor-preferences';
import type { EditorPreferences } from '@/lib/editor-preferences';
import { cn } from '@/lib/utils';
import type { Language } from '@/types/domain';
import { MONACO_LANGUAGE_IDS } from '@/types/domain';

import { EDITOR_THEME_NAME, editorTheme } from './editor-theme';

export interface CodeWorkspaceProps {
  language: Language;
  value: string;
  onChange: (value: string) => void;
  height?: string;
  readOnly?: boolean;
  /** Presentation-only editor preferences; never sent with a run or submit. */
  preferences?: EditorPreferences;
}

/**
 * Monaco editor surface.
 *
 * Monaco itself is fetched from the CDN by `@monaco-editor/react` only when this
 * component mounts, and the Coding Lab route is code-split, so the editor never
 * enters the initial bundle. The theme is defined from the ADAPTIQ tokens rather
 * than relying on the default dark theme.
 *
 * If the CDN cannot be reached, the learner keeps a plain-text editor instead of
 * a blank panel. Editing is all that happens locally — nothing is executed.
 */
export function CodeWorkspace({
  language,
  value,
  onChange,
  height = '100%',
  readOnly = false,
  preferences = DEFAULT_EDITOR_PREFERENCES,
}: CodeWorkspaceProps) {
  const [loadFailed, setLoadFailed] = useState(false);
  const { fontSize, wordWrap, tabSize } = preferences;

  useEffect(() => {
    let active = true;
    loader.init().catch(() => {
      if (active) setLoadFailed(true);
    });
    return () => {
      active = false;
    };
  }, []);

  if (loadFailed) {
    return (
      <div className="flex h-full flex-col gap-2 p-3">
        <p role="alert" className="flex items-start gap-2 text-xs text-muted">
          <AlertTriangle aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-danger-text" />
          Rich editor unavailable — Monaco could not be loaded. Plain-text editing still works; no code is executed in the
          browser.
        </p>
        <Textarea
          aria-label="Source code"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          readOnly={readOnly}
          spellCheck={false}
          wrap={wordWrap === 'on' ? 'soft' : 'off'}
          // Font size and tab rendering are supported by a textarea; soft wrap is
          // toggled with the `wrap` attribute above.
          style={{ fontSize, tabSize }}
          className={cn('min-h-64 flex-1 font-mono', wordWrap === 'off' && 'whitespace-pre overflow-x-auto')}
          containerClassName="flex-1"
        />
      </div>
    );
  }

  return (
    <Editor
      height={height}
      language={MONACO_LANGUAGE_IDS[language]}
      value={value}
      onChange={(next) => onChange(next ?? '')}
      theme={EDITOR_THEME_NAME}
      beforeMount={(monaco) => {
        monaco.editor.defineTheme(EDITOR_THEME_NAME, editorTheme);
      }}
      loading={
        <div role="status" className="flex h-full items-center justify-center text-sm text-muted">
          Loading editor…
        </div>
      }
      options={{
        readOnly,
        ariaLabel: 'Source code editor',
        minimap: { enabled: false },
        fontSize,
        lineHeight: Math.round(fontSize * 1.6),
        fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
        fontLigatures: true,
        scrollBeyondLastLine: false,
        smoothScrolling: true,
        padding: { top: 12, bottom: 12 },
        automaticLayout: true,
        tabSize,
        renderLineHighlight: 'line',
        scrollbar: { useShadows: false, verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
        overviewRulerLanes: 0,
        wordWrap,
        contextmenu: true,
        accessibilitySupport: 'auto',
      }}
    />
  );
}
