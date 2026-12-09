import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

describe('tool apps', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.location.hash = '';
  });

  test('List Converter turns a column into a comma list', async () => {
    window.location.hash = '#/list';
    render(<App />);

    const input = await screen.findByRole('textbox', { name: /list tool input/i });
    fireEvent.change(input, { target: { value: 'a\nb\nc' } });

    const output = screen.getByRole('textbox', { name: /list tool output/i });
    expect(output.value).toBe('a, b, c');
  });

  test('Sort & Dedupe sorts and removes duplicates', async () => {
    window.location.hash = '#/sort';
    render(<App />);

    const input = await screen.findByRole('textbox', { name: /input lines/i });
    fireEvent.change(input, { target: { value: 'banana\napple\nbanana' } });

    // Enable "Remove duplicates".
    fireEvent.click(screen.getByLabelText(/remove duplicates/i));

    const output = screen.getByRole('textbox', { name: /output lines/i });
    expect(output.value).toBe('apple\nbanana');
  });
});
