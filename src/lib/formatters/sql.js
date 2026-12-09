import { FormatError } from './json';

export const SQL_DIALECTS = [
  { value: 'sql', label: 'Standard SQL' },
  { value: 'mysql', label: 'MySQL' },
  { value: 'postgresql', label: 'PostgreSQL' },
  { value: 'transactsql', label: 'SQL Server' },
  { value: 'bigquery', label: 'BigQuery' },
  { value: 'sqlite', label: 'SQLite' },
  { value: 'mariadb', label: 'MariaDB' },
  { value: 'db2', label: 'Db2' },
  { value: 'plsql', label: 'PL/SQL' },
  { value: 'redshift', label: 'Redshift' },
  { value: 'spark', label: 'Spark' },
  { value: 'snowflake', label: 'Snowflake' },
];

// Lazy-loaded SQL formatter with dialect + keyword-case options.
export async function sqlFormat(text, options = {}) {
  const { format } = await import('sql-formatter');
  const { dialect = 'sql', keywordCase = 'upper', indent = 2 } = options;
  try {
    return format(text, {
      language: dialect,
      keywordCase,
      tabWidth: indent === 'tab' ? 2 : indent,
      useTabs: indent === 'tab',
    });
  } catch (err) {
    throw new FormatError((err?.message || 'SQL formatting failed').split('\n')[0]);
  }
}
