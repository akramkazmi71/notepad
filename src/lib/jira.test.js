import { jiraUrl, jiraLabel } from './jira';

describe('jira helpers', () => {
  it('builds a browse URL from a key + base (trimming a trailing slash)', () => {
    expect(jiraUrl('PROJ-123', 'https://team.atlassian.net')).toBe(
      'https://team.atlassian.net/browse/PROJ-123'
    );
    expect(jiraUrl('PROJ-123', 'https://team.atlassian.net/')).toBe(
      'https://team.atlassian.net/browse/PROJ-123'
    );
  });

  it('passes a full URL through unchanged', () => {
    expect(jiraUrl('https://x.atlassian.net/browse/AB-1', 'https://team.atlassian.net')).toBe(
      'https://x.atlassian.net/browse/AB-1'
    );
  });

  it('returns null for a bare key with no base, or empty input', () => {
    expect(jiraUrl('PROJ-1', '')).toBeNull();
    expect(jiraUrl('', 'https://team.atlassian.net')).toBeNull();
    expect(jiraUrl('   ', 'https://team.atlassian.net')).toBeNull();
  });

  it('labels a bare key as itself and extracts the key from a URL', () => {
    expect(jiraLabel('PROJ-123')).toBe('PROJ-123');
    expect(jiraLabel('https://team.atlassian.net/browse/AB-9')).toBe('AB-9');
    expect(jiraLabel('')).toBe('');
  });
});
