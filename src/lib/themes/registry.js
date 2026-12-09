// A theme is ONE definition: `ui` tokens (the app-wide CSS variables) plus an
// `editor` palette (background/foreground/selection + syntax colours) used to
// build the CodeMirror theme. Adding a theme = adding one entry here.
//
// base: 'light' | 'dark' decides which System-mode slot it can fill.
// contrast: 'high' marks the accessibility themes.

function theme(id, name, base, ui, editor, extra = {}) {
  return { id, name, base, ui, editor, ...extra };
}

export const THEMES = [
  // ---------------- Dark ----------------
  theme('textpad-dark', 'Textpad Dark', 'dark',
    { bgPrimary: '#121212', bgSecondary: '#1b1b1b', bgTertiary: '#2a2a2a', textPrimary: '#ededed', textSecondary: '#b4b4b4', textMuted: '#8a8a8a', accent: '#4f93f7', accentHover: '#3b82f6', border: '#3a3a3a', borderStrong: '#4a4a4a', inputBg: '#262626', gutterBg: '#1b1b1b', gutterText: '#9aa0a6', activeLine: 'rgba(255,255,255,0.055)', activeGutter: 'rgba(255,255,255,0.09)', danger: '#f1707b', success: '#4ec07a', focus: '#4f93f7' },
    { bg: '#121212', fg: '#ededed', caret: '#4f93f7', selection: '#2a4668', lineHighlight: 'rgba(255,255,255,0.05)', gutterBg: '#1b1b1b', gutterFg: '#9aa0a6', keyword: '#4f93f7', string: '#7fb886', number: '#d19a66', comment: '#7a7a7a', variable: '#ededed', func: '#61afef', type: '#e5c07b', operator: '#56b6c2', tag: '#e06c75', attribute: '#d19a66' }),
  theme('one-dark', 'One Dark', 'dark',
    { bgPrimary: '#282c34', bgSecondary: '#21252b', bgTertiary: '#2c313a', textPrimary: '#abb2bf', textSecondary: '#9aa0ad', textMuted: '#868d9b', accent: '#61afef', accentHover: '#519fde', border: '#3b4048', borderStrong: '#4b5263', inputBg: '#1e2227', gutterBg: '#21252b', gutterText: '#7d8799', activeLine: 'rgba(153,174,214,0.08)', activeGutter: 'rgba(153,174,214,0.12)', danger: '#e06c75', success: '#98c379', focus: '#61afef' },
    { bg: '#282c34', fg: '#abb2bf', caret: '#528bff', selection: '#3e4451', lineHighlight: 'rgba(153,174,214,0.08)', gutterBg: '#282c34', gutterFg: '#7d8799', keyword: '#c678dd', string: '#98c379', number: '#d19a66', comment: '#7d8799', variable: '#e06c75', func: '#61afef', type: '#e5c07b', operator: '#56b6c2', tag: '#e06c75', attribute: '#d19a66' }),
  theme('dracula', 'Dracula', 'dark',
    { bgPrimary: '#282a36', bgSecondary: '#21222c', bgTertiary: '#343746', textPrimary: '#f8f8f2', textSecondary: '#c7c8d1', textMuted: '#9496a3', accent: '#bd93f9', accentHover: '#a97fe8', border: '#44475a', borderStrong: '#565a73', inputBg: '#21222c', gutterBg: '#21222c', gutterText: '#8d91a8', activeLine: 'rgba(255,255,255,0.06)', activeGutter: 'rgba(255,255,255,0.1)', danger: '#ff5555', success: '#50fa7b', focus: '#bd93f9' },
    { bg: '#282a36', fg: '#f8f8f2', caret: '#f8f8f0', selection: '#44475a', lineHighlight: 'rgba(255,255,255,0.05)', gutterBg: '#282a36', gutterFg: '#8d91a8', keyword: '#ff79c6', string: '#f1fa8c', number: '#bd93f9', comment: '#6272a4', variable: '#f8f8f2', func: '#50fa7b', type: '#8be9fd', operator: '#ff79c6', tag: '#ff79c6', attribute: '#50fa7b' }),
  theme('monokai', 'Monokai', 'dark',
    { bgPrimary: '#272822', bgSecondary: '#1f201a', bgTertiary: '#34352c', textPrimary: '#f8f8f2', textSecondary: '#cfd0c2', textMuted: '#a0a18f', accent: '#a6e22e', accentHover: '#92c926', border: '#414339', borderStrong: '#55574a', inputBg: '#1f201a', gutterBg: '#1f201a', gutterText: '#90917f', activeLine: 'rgba(255,255,255,0.05)', activeGutter: 'rgba(255,255,255,0.09)', danger: '#f92672', success: '#a6e22e', focus: '#a6e22e' },
    { bg: '#272822', fg: '#f8f8f2', caret: '#f8f8f0', selection: '#49483e', lineHighlight: 'rgba(255,255,255,0.05)', gutterBg: '#272822', gutterFg: '#90917f', keyword: '#f92672', string: '#e6db74', number: '#ae81ff', comment: '#75715e', variable: '#f8f8f2', func: '#a6e22e', type: '#66d9ef', operator: '#f92672', tag: '#f92672', attribute: '#a6e22e' }),
  theme('nord', 'Nord', 'dark',
    { bgPrimary: '#2e3440', bgSecondary: '#272b35', bgTertiary: '#3b4252', textPrimary: '#e5e9f0', textSecondary: '#c3cad9', textMuted: '#97a0b5', accent: '#88c0d0', accentHover: '#79b0c0', border: '#434c5e', borderStrong: '#4c566a', inputBg: '#272b35', gutterBg: '#272b35', gutterText: '#8893a8', activeLine: 'rgba(255,255,255,0.05)', activeGutter: 'rgba(255,255,255,0.09)', danger: '#bf616a', success: '#a3be8c', focus: '#88c0d0' },
    { bg: '#2e3440', fg: '#e5e9f0', caret: '#88c0d0', selection: '#434c5e', lineHighlight: 'rgba(255,255,255,0.04)', gutterBg: '#2e3440', gutterFg: '#8893a8', keyword: '#81a1c1', string: '#a3be8c', number: '#b48ead', comment: '#67738a', variable: '#e5e9f0', func: '#88c0d0', type: '#8fbcbb', operator: '#81a1c1', tag: '#81a1c1', attribute: '#8fbcbb' }),
  theme('tokyo-night', 'Tokyo Night', 'dark',
    { bgPrimary: '#1a1b26', bgSecondary: '#16161e', bgTertiary: '#24283b', textPrimary: '#c0caf5', textSecondary: '#9aa5ce', textMuted: '#787c99', accent: '#7aa2f7', accentHover: '#6a92e7', border: '#2a2e42', borderStrong: '#3b4261', inputBg: '#16161e', gutterBg: '#16161e', gutterText: '#787c99', activeLine: 'rgba(255,255,255,0.045)', activeGutter: 'rgba(255,255,255,0.08)', danger: '#f7768e', success: '#9ece6a', focus: '#7aa2f7' },
    { bg: '#1a1b26', fg: '#c0caf5', caret: '#c0caf5', selection: '#283457', lineHighlight: 'rgba(255,255,255,0.04)', gutterBg: '#1a1b26', gutterFg: '#787c99', keyword: '#bb9af7', string: '#9ece6a', number: '#ff9e64', comment: '#565f89', variable: '#c0caf5', func: '#7aa2f7', type: '#2ac3de', operator: '#89ddff', tag: '#f7768e', attribute: '#e0af68' }),
  theme('github-dark', 'GitHub Dark', 'dark',
    { bgPrimary: '#0d1117', bgSecondary: '#161b22', bgTertiary: '#21262d', textPrimary: '#e6edf3', textSecondary: '#b1bac4', textMuted: '#8b949e', accent: '#58a6ff', accentHover: '#4894ee', border: '#30363d', borderStrong: '#6e7781', inputBg: '#0d1117', gutterBg: '#0d1117', gutterText: '#8b949e', activeLine: 'rgba(255,255,255,0.045)', activeGutter: 'rgba(255,255,255,0.08)', danger: '#ff7b72', success: '#3fb950', focus: '#58a6ff' },
    { bg: '#0d1117', fg: '#e6edf3', caret: '#58a6ff', selection: '#264166', lineHighlight: 'rgba(255,255,255,0.04)', gutterBg: '#0d1117', gutterFg: '#8b949e', keyword: '#ff7b72', string: '#a5d6ff', number: '#79c0ff', comment: '#8b949e', variable: '#e6edf3', func: '#d2a8ff', type: '#7ee787', operator: '#79c0ff', tag: '#7ee787', attribute: '#79c0ff' }),
  theme('solarized-dark', 'Solarized Dark', 'dark',
    { bgPrimary: '#002b36', bgSecondary: '#073642', bgTertiary: '#0a4250', textPrimary: '#eee8d5', textSecondary: '#93a1a1', textMuted: '#839496', accent: '#268bd2', accentHover: '#1f7bc0', border: '#0f4a58', borderStrong: '#3a8296', inputBg: '#073642', gutterBg: '#073642', gutterText: '#839496', activeLine: 'rgba(255,255,255,0.04)', activeGutter: 'rgba(255,255,255,0.08)', danger: '#dc322f', success: '#859900', focus: '#268bd2' },
    { bg: '#002b36', fg: '#93a1a1', caret: '#268bd2', selection: '#0a4a58', lineHighlight: 'rgba(255,255,255,0.04)', gutterBg: '#002b36', gutterFg: '#586e75', keyword: '#859900', string: '#2aa198', number: '#d33682', comment: '#586e75', variable: '#268bd2', func: '#268bd2', type: '#b58900', operator: '#859900', tag: '#268bd2', attribute: '#b58900' }),
  theme('gruvbox-dark', 'Gruvbox Dark', 'dark',
    { bgPrimary: '#282828', bgSecondary: '#1d2021', bgTertiary: '#3c3836', textPrimary: '#ebdbb2', textSecondary: '#d5c4a1', textMuted: '#a89984', accent: '#83a598', accentHover: '#729488', border: '#504945', borderStrong: '#928374', inputBg: '#1d2021', gutterBg: '#1d2021', gutterText: '#928374', activeLine: 'rgba(255,255,255,0.045)', activeGutter: 'rgba(255,255,255,0.08)', danger: '#fb4934', success: '#b8bb26', focus: '#83a598' },
    { bg: '#282828', fg: '#ebdbb2', caret: '#ebdbb2', selection: '#504945', lineHighlight: 'rgba(255,255,255,0.04)', gutterBg: '#282828', gutterFg: '#928374', keyword: '#fb4934', string: '#b8bb26', number: '#d3869b', comment: '#928374', variable: '#ebdbb2', func: '#8ec07c', type: '#fabd2f', operator: '#fe8019', tag: '#fb4934', attribute: '#fabd2f' }),
  theme('catppuccin-mocha', 'Catppuccin Mocha', 'dark',
    { bgPrimary: '#1e1e2e', bgSecondary: '#181825', bgTertiary: '#313244', textPrimary: '#cdd6f4', textSecondary: '#a6adc8', textMuted: '#9399b2', accent: '#89b4fa', accentHover: '#79a4ea', border: '#313244', borderStrong: '#6c7086', inputBg: '#181825', gutterBg: '#181825', gutterText: '#7f849c', activeLine: 'rgba(255,255,255,0.045)', activeGutter: 'rgba(255,255,255,0.08)', danger: '#f38ba8', success: '#a6e3a1', focus: '#89b4fa' },
    { bg: '#1e1e2e', fg: '#cdd6f4', caret: '#f5e0dc', selection: '#313244', lineHighlight: 'rgba(255,255,255,0.04)', gutterBg: '#1e1e2e', gutterFg: '#7f849c', keyword: '#cba6f7', string: '#a6e3a1', number: '#fab387', comment: '#6c7086', variable: '#cdd6f4', func: '#89b4fa', type: '#f9e2af', operator: '#89dceb', tag: '#f38ba8', attribute: '#fab387' }),

  // ---------------- Light ----------------
  theme('textpad-light', 'Textpad Light', 'light',
    { bgPrimary: '#ffffff', bgSecondary: '#f6f7f9', bgTertiary: '#e9ecef', textPrimary: '#1a1d21', textSecondary: '#4a5159', textMuted: '#6b7280', accent: '#1d6ae5', accentHover: '#1558c4', border: '#d6dae0', borderStrong: '#868e9a', inputBg: '#ffffff', gutterBg: '#f1f3f5', gutterText: '#596069', activeLine: 'rgba(29,106,229,0.06)', activeGutter: 'rgba(29,106,229,0.12)', danger: '#c62f3b', success: '#1a7f37', focus: '#1d6ae5' },
    { bg: '#ffffff', fg: '#1a1d21', caret: '#1d6ae5', selection: '#cfe0ff', lineHighlight: 'rgba(29,106,229,0.06)', gutterBg: '#f1f3f5', gutterFg: '#596069', keyword: '#1d6ae5', string: '#1a7f37', number: '#b8530f', comment: '#6b7280', variable: '#1a1d21', func: '#6639ba', type: '#953800', operator: '#0969da', tag: '#c62f3b', attribute: '#b8530f' }),
  theme('github-light', 'GitHub Light', 'light',
    { bgPrimary: '#ffffff', bgSecondary: '#f6f8fa', bgTertiary: '#eaeef2', textPrimary: '#1f2328', textSecondary: '#57606a', textMuted: '#6e7781', accent: '#0969da', accentHover: '#0860c8', border: '#d0d7de', borderStrong: '#8c959f', inputBg: '#ffffff', gutterBg: '#f6f8fa', gutterText: '#6e7781', activeLine: 'rgba(9,105,218,0.05)', activeGutter: 'rgba(9,105,218,0.1)', danger: '#cf222e', success: '#1a7f37', focus: '#0969da' },
    { bg: '#ffffff', fg: '#1f2328', caret: '#0969da', selection: '#cfe0ff', lineHighlight: 'rgba(9,105,218,0.05)', gutterBg: '#ffffff', gutterFg: '#6e7781', keyword: '#cf222e', string: '#0a3069', number: '#0550ae', comment: '#6e7781', variable: '#1f2328', func: '#8250df', type: '#116329', operator: '#0550ae', tag: '#116329', attribute: '#0550ae' }),
  theme('solarized-light', 'Solarized Light', 'light',
    { bgPrimary: '#fdf6e3', bgSecondary: '#eee8d5', bgTertiary: '#e3ddca', textPrimary: '#073642', textSecondary: '#586e75', textMuted: '#657b83', accent: '#268bd2', accentHover: '#1f7bc0', border: '#ddd6c1', borderStrong: '#8a8372', inputBg: '#fdf6e3', gutterBg: '#eee8d5', gutterText: '#657b83', activeLine: 'rgba(0,43,54,0.05)', activeGutter: 'rgba(0,43,54,0.1)', danger: '#dc322f', success: '#859900', focus: '#268bd2' },
    { bg: '#fdf6e3', fg: '#586e75', caret: '#268bd2', selection: '#e3ddca', lineHighlight: 'rgba(0,43,54,0.04)', gutterBg: '#fdf6e3', gutterFg: '#93a1a1', keyword: '#859900', string: '#2aa198', number: '#d33682', comment: '#93a1a1', variable: '#268bd2', func: '#268bd2', type: '#b58900', operator: '#859900', tag: '#268bd2', attribute: '#b58900' }),
  theme('gruvbox-light', 'Gruvbox Light', 'light',
    { bgPrimary: '#fbf1c7', bgSecondary: '#f2e5bc', bgTertiary: '#ebdbb2', textPrimary: '#3c3836', textSecondary: '#504945', textMuted: '#7c6f64', accent: '#076678', accentHover: '#065568', border: '#e0d5a8', borderStrong: '#928374', inputBg: '#fbf1c7', gutterBg: '#f2e5bc', gutterText: '#7c6f64', activeLine: 'rgba(60,56,54,0.05)', activeGutter: 'rgba(60,56,54,0.1)', danger: '#9d0006', success: '#79740e', focus: '#076678' },
    { bg: '#fbf1c7', fg: '#3c3836', caret: '#3c3836', selection: '#ebdbb2', lineHighlight: 'rgba(60,56,54,0.04)', gutterBg: '#fbf1c7', gutterFg: '#a89984', keyword: '#9d0006', string: '#79740e', number: '#8f3f71', comment: '#a89984', variable: '#3c3836', func: '#427b58', type: '#b57614', operator: '#af3a03', tag: '#9d0006', attribute: '#b57614' }),
  theme('catppuccin-latte', 'Catppuccin Latte', 'light',
    { bgPrimary: '#eff1f5', bgSecondary: '#e6e9ef', bgTertiary: '#dce0e8', textPrimary: '#4c4f69', textSecondary: '#5c5f77', textMuted: '#6c6f85', accent: '#1e66f5', accentHover: '#1a5ae0', border: '#ccd0da', borderStrong: '#7c7f93', inputBg: '#eff1f5', gutterBg: '#e6e9ef', gutterText: '#6c6f85', activeLine: 'rgba(30,102,245,0.05)', activeGutter: 'rgba(30,102,245,0.1)', danger: '#d20f39', success: '#40a02b', focus: '#1e66f5' },
    { bg: '#eff1f5', fg: '#4c4f69', caret: '#dc8a78', selection: '#dce0e8', lineHighlight: 'rgba(30,102,245,0.04)', gutterBg: '#eff1f5', gutterFg: '#8c8fa1', keyword: '#8839ef', string: '#40a02b', number: '#fe640b', comment: '#9ca0b0', variable: '#4c4f69', func: '#1e66f5', type: '#df8e1d', operator: '#04a5e5', tag: '#d20f39', attribute: '#fe640b' }),
  theme('quiet-light', 'Quiet Light', 'light',
    { bgPrimary: '#f5f5f5', bgSecondary: '#ececec', bgTertiary: '#e0e0e0', textPrimary: '#333333', textSecondary: '#555555', textMuted: '#777777', accent: '#4b83cd', accentHover: '#3f72b8', border: '#d4d4d4', borderStrong: '#878787', inputBg: '#ffffff', gutterBg: '#ececec', gutterText: '#808080', activeLine: 'rgba(75,131,205,0.05)', activeGutter: 'rgba(75,131,205,0.1)', danger: '#c7254e', success: '#448c27', focus: '#4b83cd' },
    { bg: '#f5f5f5', fg: '#333333', caret: '#4b83cd', selection: '#c9d0d9', lineHighlight: 'rgba(75,131,205,0.04)', gutterBg: '#f5f5f5', gutterFg: '#9e9e9e', keyword: '#4b69c6', string: '#448c27', number: '#ab6526', comment: '#aaaaaa', variable: '#333333', func: '#aa3731', type: '#7a3e9d', operator: '#777777', tag: '#4f9fcf', attribute: '#ab6526' }),

  // ---------------- High contrast ----------------
  theme('hc-dark', 'High Contrast Dark', 'dark',
    { bgPrimary: '#000000', bgSecondary: '#0a0a0a', bgTertiary: '#1a1a1a', textPrimary: '#ffffff', textSecondary: '#e6e6e6', textMuted: '#c4c4c4', accent: '#64b5ff', accentHover: '#4aa3f5', border: '#6e6e6e', borderStrong: '#9e9e9e', inputBg: '#000000', gutterBg: '#000000', gutterText: '#d0d0d0', activeLine: 'rgba(255,255,255,0.12)', activeGutter: 'rgba(255,255,255,0.18)', danger: '#ff8a8a', success: '#7ee787', focus: '#ffd400' },
    { bg: '#000000', fg: '#ffffff', caret: '#ffd400', selection: '#005f87', lineHighlight: 'rgba(255,255,255,0.1)', gutterBg: '#000000', gutterFg: '#d0d0d0', keyword: '#64b5ff', string: '#7ee787', number: '#ffb86c', comment: '#c4c4c4', variable: '#ffffff', func: '#9cdcfe', type: '#ffd400', operator: '#ffffff', tag: '#ff8a8a', attribute: '#ffb86c' },
    { contrast: 'high' }),
  theme('hc-light', 'High Contrast Light', 'light',
    { bgPrimary: '#ffffff', bgSecondary: '#f2f2f2', bgTertiary: '#e4e4e4', textPrimary: '#000000', textSecondary: '#1a1a1a', textMuted: '#3a3a3a', accent: '#0033cc', accentHover: '#002aa8', border: '#595959', borderStrong: '#333333', inputBg: '#ffffff', gutterBg: '#f2f2f2', gutterText: '#333333', activeLine: 'rgba(0,0,0,0.08)', activeGutter: 'rgba(0,0,0,0.14)', danger: '#b10016', success: '#006b1f', focus: '#0033cc' },
    { bg: '#ffffff', fg: '#000000', caret: '#0033cc', selection: '#b5d5ff', lineHighlight: 'rgba(0,0,0,0.06)', gutterBg: '#ffffff', gutterFg: '#333333', keyword: '#0033cc', string: '#006b1f', number: '#8a3a00', comment: '#3a3a3a', variable: '#000000', func: '#5a0b9d', type: '#8a3a00', operator: '#000000', tag: '#b10016', attribute: '#8a3a00' },
    { contrast: 'high' }),
];

export const THEME_MAP = Object.fromEntries(THEMES.map((t) => [t.id, t]));
export const DARK_THEMES = THEMES.filter((t) => t.base === 'dark');
export const LIGHT_THEMES = THEMES.filter((t) => t.base === 'light');

export function getTheme(id) {
  return THEME_MAP[id] ?? THEME_MAP['textpad-dark'];
}
