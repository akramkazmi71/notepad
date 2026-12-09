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

    // Theme toggle flips the body attribute.
    const themeBtn = screen.getByRole('button', { name: /switch to (light|dark) mode/i });
    fireEvent.click(themeBtn);
    expect(['light', 'dark']).toContain(document.body.getAttribute('data-theme'));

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

  test('hash route loads a lazy tool app with the editor bridge', async () => {
    window.location.hash = '#/diff';
    render(<App />);

    // Lazy-loaded tool renders via Suspense, with Send to editor / Copy output.
    expect(await screen.findByText(/full tool arrives in Phase 4/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send to editor/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /copy output/i })).toBeInTheDocument();
    expect(errorSpy).not.toHaveBeenCalled();
  });
});
