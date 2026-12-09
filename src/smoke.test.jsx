import { fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';

// Exercises the main interactions and asserts nothing throws or logs an error
// (a stand-in for a manual "no console errors" check in the browser).
describe('App smoke test', () => {
  let errorSpy;

  beforeEach(() => {
    window.localStorage.clear();
    window.location.hash = '';
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    errorSpy.mockRestore();
  });

  test('renders and survives core interactions without errors', () => {
    render(<App />);

    // Theme picker applies a chosen theme app-wide (Dark mode + Dracula).
    fireEvent.click(screen.getByRole('button', { name: /themes & editor appearance/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Dark$/ }));
    fireEvent.click(screen.getByRole('button', { name: /^Dracula$/i }));
    expect(document.body.getAttribute('data-theme')).toBe('dark');
    expect(document.body.getAttribute('data-theme-id')).toBe('dracula');

    // Sidebar lists at least one note and "New note" adds another.
    const sidebar = screen.getByRole('complementary', { name: /notes/i });
    const before = within(sidebar).getAllByRole('button', { name: /delete/i }).length;
    fireEvent.click(within(sidebar).getByRole('button', { name: /new note/i }));
    const after = within(sidebar).getAllByRole('button', { name: /delete/i }).length;
    expect(after).toBe(before + 1);

    // Command palette opens on Ctrl/Cmd+K.
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    expect(screen.getByRole('dialog', { name: /command palette/i })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });

    // Status bar reports save status (Saved / Saving…) and counts.
    expect(screen.getByText(/sav(ed|ing)/i)).toBeInTheDocument();
    expect(screen.getByText(/0 words/i)).toBeInTheDocument();

    // Language override select is present.
    expect(screen.getByRole('combobox', { name: /language mode/i })).toBeInTheDocument();

    expect(errorSpy).not.toHaveBeenCalled();
  });

  test('find widget opens on Cmd+F with toggles, and Cmd+H expands replace', () => {
    render(<App />);

    fireEvent.keyDown(window, { key: 'f', metaKey: true });
    expect(screen.getByRole('search', { name: /find and replace/i })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /^find$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /match case/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /match whole word/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /regular expression/i })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'h', metaKey: true });
    expect(screen.getByRole('textbox', { name: /^replace$/i })).toBeInTheDocument();
    expect(errorSpy).not.toHaveBeenCalled();
  });

  test('hash route loads a lazy tool app with the editor bridge', async () => {
    window.location.hash = '#/diff';
    render(<App />);

    // Lazy-loaded Diff app renders via Suspense with its diff-specific controls.
    expect(await screen.findByRole('button', { name: /copy unified diff/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^split$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /original → editor/i })).toBeInTheDocument();
    expect(errorSpy).not.toHaveBeenCalled();
  });
});
