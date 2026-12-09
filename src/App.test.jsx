import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  test('toggles line wrapping in the CodeMirror editor and persists preference', () => {
    const { container } = render(<App />);

    const wrapButton = screen.getByRole('button', { name: /wrap:/i });
    expect(wrapButton).toHaveTextContent('Wrap: On');
    expect(wrapButton).toHaveAttribute('aria-pressed', 'true');
    expect(container.querySelector('.cm-lineWrapping')).toBeInTheDocument();

    fireEvent.click(wrapButton);

    expect(wrapButton).toHaveTextContent('Wrap: Off');
    expect(wrapButton).toHaveAttribute('aria-pressed', 'false');
    expect(container.querySelector('.cm-lineWrapping')).not.toBeInTheDocument();
    expect(window.localStorage.getItem('textWrap')).toBe('false');
  });

  test('renders toolbar controls for Notepad', () => {
    render(<App />);

    expect(screen.getByText('Notepad')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /format json/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /download/i })).toBeInTheDocument();
  });
});
