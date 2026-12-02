/**
 * Monaco theme for the Coding Lab editor.
 *
 * The theme lives here rather than inside the workspace component so the
 * editor colours have one home, next to the rest of the ADAPTIQ tokens. Values
 * mirror `src/styles/index.css`; the colours are unchanged from the theme the
 * workspace defined inline, so moving them does not alter the editor.
 *
 * Comments and gutter numbers are 11–13px text, so they are kept above 4.5:1
 * against `editor.background` rather than the near-invisible Monaco defaults.
 */
export const EDITOR_THEME_NAME = 'adaptiq-dark';

export const editorTheme = {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: 'comment', foreground: '93A1B3', fontStyle: 'italic' },
    { token: 'keyword', foreground: '168BFF' },
    { token: 'string', foreground: 'A8C6E8' },
    { token: 'number', foreground: 'F02D3A' },
    { token: 'type', foreground: 'F1F5FA' },
  ],
  colors: {
    'editor.background': '#0D1219',
    'editor.foreground': '#F1F5FA',
    'editorLineNumber.foreground': '#6F7E92',
    'editorLineNumber.activeForeground': '#A7B4C4',
    'editor.lineHighlightBackground': '#151B24',
    'editor.selectionBackground': '#168BFF33',
    'editorCursor.foreground': '#168BFF',
    'editorIndentGuide.background1': '#1E2836',
    'editorWidget.background': '#1D2634',
    'editorSuggestWidget.background': '#1D2634',
    'editorGutter.background': '#0D1219',
    'scrollbarSlider.background': '#313D4E66',
  },
};
