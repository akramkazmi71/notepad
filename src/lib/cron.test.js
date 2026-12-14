import {
  FIELDS,
  parseCron,
  parseField,
  describeCron,
  describeParts,
  nextRuns,
} from './cron';

// Helper: parse and assert there was no error, returning the fields object.
function fieldsOf(expr) {
  const parsed = parseCron(expr);
  expect(parsed.error).toBeUndefined();
  return parsed.fields;
}

// Helper: sorted array of a field's matched values.
const setOf = (field) => [...field.set].sort((a, b) => a - b);

describe('parseCron — valid expression', () => {
  it('parses sets, description and first next-run for "30 9 1 6 1"', () => {
    const fields = fieldsOf('30 9 1 6 1');

    expect(setOf(fields.minute)).toEqual([30]);
    expect(setOf(fields.hour)).toEqual([9]);
    expect(setOf(fields.dom)).toEqual([1]);
    expect(setOf(fields.month)).toEqual([6]);
    expect(setOf(fields.dow)).toEqual([1]);

    // Both day-of-month and day-of-week are restricted → joined with "or".
    expect(describeCron(fields)).toBe(
      'At 09:30 on day-of-month 1 or on Monday in June.'
    );

    // First run after a fixed instant: next June that satisfies the clock,
    // on the 1st OR a Monday. 2024-06-01 09:30 (a Saturday, day-of-month 1).
    const runs = nextRuns(fields, new Date('2024-01-01T00:00:00'), 1);
    expect(runs).toHaveLength(1);
    expect(runs[0].getMonth()).toBe(5); // June (0-based)
    expect(runs[0].getDate()).toBe(1);
    expect(runs[0].getHours()).toBe(9);
    expect(runs[0].getMinutes()).toBe(30);
  });
});

describe('parseCron — steps, ranges and lists', () => {
  it('*/5 * * * * yields every 5th minute and "Every ... minute" wording', () => {
    const fields = fieldsOf('*/5 * * * *');
    expect(setOf(fields.minute)).toEqual([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
    // hour/dom/month/dow all wildcards.
    expect(fields.hour.parts[0].kind).toBe('all');
    expect(describeCron(fields)).toBe('At every 5th minute.');
  });

  it('range a-b expands inclusively (1-5 → Mon-Fri)', () => {
    const fields = fieldsOf('0 9 * * 1-5');
    expect(setOf(fields.dow)).toEqual([1, 2, 3, 4, 5]);
    expect(fields.dow.parts).toEqual([{ kind: 'range', start: 1, end: 5 }]);
    expect(describeCron(fields)).toBe('At 09:00 on Monday through Friday.');
  });

  it('list a,b collects both values', () => {
    const fields = fieldsOf('0 0 * * 1,4');
    expect(setOf(fields.dow)).toEqual([1, 4]);
    expect(fields.dow.parts).toEqual([
      { kind: 'single', value: 1 },
      { kind: 'single', value: 4 },
    ]);
  });

  it('range with a step a-b/n only keeps stepped values', () => {
    const fields = fieldsOf('0 0-10/2 * * *');
    expect(setOf(fields.hour)).toEqual([0, 2, 4, 6, 8, 10]);
    expect(fields.hour.parts).toEqual([
      { kind: 'rangeStep', start: 0, end: 10, step: 2 },
    ]);
  });

  it('value with a step a/n steps from the value to the field max', () => {
    const fields = fieldsOf('0 3/6 * * *');
    expect(setOf(fields.hour)).toEqual([3, 9, 15, 21]);
    expect(fields.hour.parts).toEqual([{ kind: 'stepFrom', start: 3, step: 6 }]);
  });
});

describe('parseCron — invalid expressions produce errors', () => {
  it('out-of-range value', () => {
    const parsed = parseCron('99 * * * *');
    expect(parsed.fields).toBeUndefined();
    expect(parsed.error).toMatch(/out of range/);
  });

  it('wrong field count (too few)', () => {
    const parsed = parseCron('* * *');
    expect(parsed.fields).toBeUndefined();
    expect(parsed.error).toMatch(/Expected 5 fields/);
  });

  it('wrong field count (too many)', () => {
    const parsed = parseCron('* * * * * *');
    expect(parsed.error).toMatch(/got 6/);
  });

  it('empty expression', () => {
    expect(parseCron('   ').error).toMatch(/Enter a cron expression/);
  });

  it('reversed range (start greater than end)', () => {
    const parsed = parseCron('0 0 * * 5-1');
    expect(parsed.fields).toBeUndefined();
    expect(parsed.error).toMatch(/range start greater than end/);
  });

  it('non-numeric value', () => {
    expect(parseCron('a * * * *').error).toMatch(/invalid value/);
  });

  it('zero / non-positive step', () => {
    expect(parseCron('*/0 * * * *').error).toMatch(/positive integer/);
  });

  it('parseField reports an empty field directly', () => {
    const meta = FIELDS[0];
    expect(parseField('', meta).error).toMatch(/is empty/);
  });
});

describe('nextRuns — DOM-OR-DOW rule', () => {
  it('"0 0 1 * 1" fires on the 1st OR any Monday (union of both)', () => {
    const fields = fieldsOf('0 0 1 * 1');
    // Start just after midnight on Thu 2024-02-01 (the 1st, not a Monday).
    const from = new Date('2024-02-01T00:00:30');
    const runs = nextRuns(fields, from, 6);

    // Every run is at 00:00 and is EITHER the 1st of a month OR a Monday.
    for (const r of runs) {
      expect(r.getHours()).toBe(0);
      expect(r.getMinutes()).toBe(0);
      const isFirst = r.getDate() === 1;
      const isMonday = r.getDay() === 1;
      expect(isFirst || isMonday).toBe(true);
    }

    // The union must include at least one Monday that is NOT the 1st, proving
    // it is an OR (not an AND) of the two day fields.
    expect(runs.some((r) => r.getDay() === 1 && r.getDate() !== 1)).toBe(true);
    // ...and the next run after 2024-02-01 00:00:30 is Monday 2024-02-05.
    expect(runs[0].getFullYear()).toBe(2024);
    expect(runs[0].getMonth()).toBe(1); // February
    expect(runs[0].getDate()).toBe(5);
    expect(runs[0].getDay()).toBe(1); // Monday
  });

  it('only day-of-week restricted → matches that weekday regardless of date', () => {
    const fields = fieldsOf('0 0 * * 0'); // every Sunday
    const runs = nextRuns(fields, new Date('2024-03-01T12:00:00'), 3);
    expect(runs).toHaveLength(3);
    for (const r of runs) {
      expect(r.getDay()).toBe(0);
      expect(r.getHours()).toBe(0);
    }
  });

  it('starts strictly after the "from" instant', () => {
    const fields = fieldsOf('* * * * *');
    const from = new Date('2024-01-01T10:00:00');
    const runs = nextRuns(fields, from, 1);
    // first match is the next whole minute, 10:01.
    expect(runs[0].getHours()).toBe(10);
    expect(runs[0].getMinutes()).toBe(1);
  });
});

describe('describeParts', () => {
  it('formats each part kind with the given value formatter and unit', () => {
    expect(describeParts([{ kind: 'all' }], String, 'minute')).toBe('every minute');
    expect(describeParts([{ kind: 'step', step: 5 }], String, 'minute')).toBe(
      'every 5th minute'
    );
    expect(
      describeParts([{ kind: 'range', start: 1, end: 3 }], (v) => `#${v}`, 'day')
    ).toBe('#1 through #3');
    // Oxford-style join across multiple parts.
    expect(
      describeParts(
        [
          { kind: 'single', value: 1 },
          { kind: 'single', value: 2 },
          { kind: 'single', value: 3 },
        ],
        String,
        'day'
      )
    ).toBe('1, 2 and 3');
  });
});
