import { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import { MergeView, unifiedMergeView, getChunks } from '@codemirror/merge';
import { EditorView, lineNumbers } from '@codemirror/view';
import { oneDark } from '@codemirror/theme-one-dark';
import { languageExtension } from '../lib/language';

function base(language, theme) {
  const exts = [lineNumbers(), EditorView.lineWrapping, languageExtension(language)];
  if (theme === 'dark') exts.push(oneDark);
  return exts;
}

// Imperative wrapper around @codemirror/merge. The CodeMirror instance owns the
// documents (so typing doesn't tear it down); edits flow back via onChange.
// The view is only rebuilt when mode/language/theme/resetKey change.
const DiffView = forwardRef(function DiffView(
  { mode, aDoc, bDoc, language, theme, resetKey, onChange, onReady },
  ref
) {
  const parentRef = useRef(null);
  const instRef = useRef(null);
  const docsRef = useRef({ a: aDoc, b: bDoc });
  docsRef.current = { a: aDoc, b: bDoc };

  useEffect(() => {
    const parent = parentRef.current;
    if (!parent) return undefined;
    parent.innerHTML = '';
    const { a, b } = docsRef.current;

    if (mode === 'unified') {
      const view = new EditorView({
        parent,
        doc: b,
        extensions: [
          base(language, theme),
          unifiedMergeView({ original: a, mergeControls: false, collapseUnchanged: { margin: 3, minSize: 4 } }),
          EditorView.updateListener.of((u) => {
            if (u.docChanged) onChange?.('b', u.state.doc.toString());
          }),
        ],
      });
      instRef.current = { mode, view };
    } else {
      const mv = new MergeView({
        parent,
        a: {
          doc: a,
          extensions: [
            base(language, theme),
            EditorView.updateListener.of((u) => {
              if (u.docChanged) onChange?.('a', u.state.doc.toString());
            }),
          ],
        },
        b: {
          doc: b,
          extensions: [
            base(language, theme),
            EditorView.updateListener.of((u) => {
              if (u.docChanged) onChange?.('b', u.state.doc.toString());
            }),
          ],
        },
        highlightChanges: true,
        gutter: true,
        collapseUnchanged: { margin: 3, minSize: 4 },
      });
      instRef.current = { mode, mv };
    }
    onReady?.();
    return () => {
      if (instRef.current?.mv) instRef.current.mv.destroy();
      else instRef.current?.view?.destroy();
      instRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, language, theme, resetKey]);

  function chunks() {
    const inst = instRef.current;
    if (!inst) return [];
    if (inst.mode === 'unified') return getChunks(inst.view.state)?.chunks ?? [];
    return inst.mv.chunks ?? [];
  }

  useImperativeHandle(ref, () => ({
    chunkCount: () => chunks().length,
    scrollToChunk(index) {
      const inst = instRef.current;
      const list = chunks();
      if (!inst || !list.length) return;
      const i = ((index % list.length) + list.length) % list.length;
      const chunk = list[i];
      const view = inst.mode === 'unified' ? inst.view : inst.mv.b;
      const pos = Math.min(chunk.fromB, view.state.doc.length);
      view.dispatch({ selection: { anchor: pos }, effects: EditorView.scrollIntoView(pos, { y: 'center' }) });
      view.focus();
    },
  }));

  return <div className="diff-view" ref={parentRef} />;
});

export default DiffView;
