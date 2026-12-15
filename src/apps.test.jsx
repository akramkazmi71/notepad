import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

describe('tool apps', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.location.hash = '';
  });

  test('List Converter turns a column into a comma list', async () => {
    // List Converter is the default tab of the merged "Lines" hub.
    window.location.hash = '#/lines';
    render(<App />);

    const input = await screen.findByRole('textbox', { name: /list tool input/i });
    fireEvent.change(input, { target: { value: 'a\nb\nc' } });

    const output = screen.getByRole('textbox', { name: /list tool output/i });
    expect(output.value).toBe('a, b, c');
  });

  test('Sort & Dedupe sorts and removes duplicates', async () => {
    // Sort & Dedupe is the second tab of the "Lines" hub.
    window.location.hash = '#/lines';
    render(<App />);
    fireEvent.click(await screen.findByRole('tab', { name: /sort & dedupe/i }));

    const input = await screen.findByRole('textbox', { name: /input lines/i });
    fireEvent.change(input, { target: { value: 'banana\napple\nbanana' } });

    // Enable "Remove duplicates".
    fireEvent.click(screen.getByLabelText(/remove duplicates/i));

    const output = screen.getByRole('textbox', { name: /output lines/i });
    expect(output.value).toBe('apple\nbanana');
  });

  test('Convert app mounts with From/To selectors', async () => {
    // Convert is the second tab of the merged "Data" hub.
    window.location.hash = '#/data';
    render(<App />);
    fireEvent.click(await screen.findByRole('tab', { name: /^convert$/i }));

    // (Conversion logic is covered by convert.test.js; this verifies the lazy
    // app mounts with its From → To controls.)
    expect(await screen.findByRole('combobox', { name: /from/i })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: /^to$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send to editor/i })).toBeInTheDocument();
  });

  test('Encode base64 encodes input', async () => {
    window.location.hash = '#/encode';
    render(<App />);

    const input = await screen.findByRole('textbox', { name: /encode input/i });
    fireEvent.change(input, { target: { value: 'hello' } });

    const output = screen.getByRole('textbox', { name: /encode output/i });
    expect(output.value).toBe('aGVsbG8=');
  });

  test('Tasks can be reordered within priority and status groups', async () => {
    window.location.hash = '#/tasks';
    render(<App />);

    async function addTask(title, priority = 'normal') {
      fireEvent.click(await screen.findByRole('button', { name: /add task/i }));
      fireEvent.change(await screen.findByRole('textbox', { name: /task title/i }), {
        target: { value: title },
      });
      if (priority !== 'normal') {
        fireEvent.change(screen.getByRole('combobox', { name: /severity/i }), {
          target: { value: priority },
        });
      }
      fireEvent.click(screen.getByRole('button', { name: /create task/i }));
      await screen.findByText(title, { selector: '.tk-item-text' });
    }

    function dragBefore(title, targetTitle) {
      const dataTransfer = {
        effectAllowed: '',
        dropEffect: '',
        data: {},
        setData(type, value) { this.data[type] = value; },
        getData(type) { return this.data[type] || ''; },
      };
      const handle = screen.getByRole('button', { name: `Drag ${title} to reorder within ${screen.getByRole('combobox', { name: /sort tasks by/i }).value}` });
      const target = screen.getByText(targetTitle, { selector: '.tk-item-text' }).closest('.tk-item');
      fireEvent.dragStart(handle, { dataTransfer });
      fireEvent.dragOver(target, { dataTransfer, clientY: 0 });
      fireEvent.drop(target, { dataTransfer, clientY: 0 });
      fireEvent.dragEnd(handle, { dataTransfer });
    }

    await addTask('First task');
    await addTask('Second task');

    dragBefore('First task', 'Second task');

    expect(Array.from(document.querySelectorAll('.tk-item-text'), (item) => item.textContent)).toEqual([
      'First task',
      'Second task',
    ]);

    await addTask('High priority task', 'high');
    dragBefore('First task', 'High priority task');
    expect(Array.from(document.querySelectorAll('.tk-item-text'), (item) => item.textContent)).toEqual([
      'High priority task',
      'First task',
      'Second task',
    ]);

    fireEvent.change(screen.getByRole('combobox', { name: /sort tasks by/i }), {
      target: { value: 'status' },
    });
    dragBefore('First task', 'High priority task');

    expect(Array.from(document.querySelectorAll('.tk-item-text'), (item) => item.textContent)).toEqual([
      'First task',
      'High priority task',
      'Second task',
    ]);
  });

  test('Recently updated sorting puts edited tasks first within the selected filter', async () => {
    window.location.hash = '#/tasks';
    render(<App />);

    async function addTask(title) {
      fireEvent.click(await screen.findByRole('button', { name: /add task/i }));
      fireEvent.change(await screen.findByRole('textbox', { name: /task title/i }), {
        target: { value: title },
      });
      fireEvent.click(screen.getByRole('button', { name: /create task/i }));
      await screen.findByText(title, { selector: '.tk-item-text' });
    }

    const taskTitles = () =>
      Array.from(document.querySelectorAll('.tk-item-text'), (item) => item.textContent);

    await addTask('First task');
    await addTask('Second task');
    await addTask('Third task');

    fireEvent.click(screen.getByText('Third task', { selector: '.tk-item-text' }));
    fireEvent.change(screen.getByRole('combobox', { name: /^status$/i }), {
      target: { value: 'in_dev' },
    });

    fireEvent.click(screen.getByText('First task', { selector: '.tk-item-text' }));
    fireEvent.change(screen.getByRole('textbox', { name: /new comment/i }), {
      target: { value: 'Latest activity' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Post' }));

    fireEvent.change(screen.getByRole('combobox', { name: /sort tasks by/i }), {
      target: { value: 'updated' },
    });
    expect(taskTitles()).toEqual(['First task', 'Third task', 'Second task']);

    fireEvent.click(screen.getByRole('button', { name: /^to do \d+$/i }));
    expect(taskTitles()).toEqual(['First task', 'Second task']);
  });

  test('Updates offers a single-day report date', async () => {
    window.location.hash = '#/tasks';
    render(<App />);

    fireEvent.click(await screen.findByRole('button', { name: /^updates$/i }));
    fireEvent.change(screen.getByRole('combobox', { name: /period/i }), {
      target: { value: 'day' },
    });

    const dateInput = screen.getByLabelText('Date');
    fireEvent.change(dateInput, { target: { value: '2024-01-15' } });

    expect(dateInput).toHaveValue('2024-01-15');
    expect(dateInput).toHaveAttribute('lang', 'en-GB');
    expect(screen.getByRole('textbox', { name: /report preview/i }).value).toContain('# Daily Update');
  });
});
