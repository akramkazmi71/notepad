import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.location.hash = '';
  });

  test('toggles line wrapping in the CodeMirror editor and persists preference', () => {
    const { container } = render(<App />);

    const wrapButton = screen.getByRole('button', { name: /text wrap on/i });
    expect(wrapButton).toHaveAttribute('aria-pressed', 'true');
    expect(container.querySelector('.cm-lineWrapping')).toBeInTheDocument();

    fireEvent.click(wrapButton);

    const wrapOff = screen.getByRole('button', { name: /text wrap off/i });
    expect(wrapOff).toHaveAttribute('aria-pressed', 'false');
    expect(container.querySelector('.cm-lineWrapping')).not.toBeInTheDocument();
    expect(window.localStorage.getItem('textpad.textWrap')).toBe('false');
  });

  test('renders Textpad branding and core controls', () => {
    render(<App />);

    expect(screen.getByText('Textpad')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /download/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^tools$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /open file/i })).toBeInTheDocument();
  });

  test('exposes JSON tools in the Tools menu', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^tools$/i }));
    expect(screen.getByRole('menuitem', { name: /format/i })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /minify json/i })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /sort json keys/i })).toBeInTheDocument();
  });
});
