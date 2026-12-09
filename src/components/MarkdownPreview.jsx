import { useMemo } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';

// Renders Markdown to sanitized HTML for the split-view preview pane.
export default function MarkdownPreview({ content }) {
  const html = useMemo(() => {
    const raw = marked.parse(content || '', { breaks: true, gfm: true });
    return DOMPurify.sanitize(raw);
  }, [content]);

  return (
    <div className="markdown-preview" aria-label="Markdown preview">
      <div
        className="markdown-body"
        // Content is sanitized with DOMPurify above.
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}
