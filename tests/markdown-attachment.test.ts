import assert from 'node:assert/strict';
import { test } from 'node:test';

import { Editor, Node } from '@tiptap/core';
import Document from '@tiptap/extension-document';
import Paragraph from '@tiptap/extension-paragraph';
import Text from '@tiptap/extension-text';

import { createMarkdown } from '../src/extensions/ExportMarkdown/createMarkdown';

test('attachment links preserve spaces and unmatched parentheses in the destination', () => {
  const attachment = Node.create({
    name: 'attachment',
    group: 'block',
    atom: true,
    addAttributes: () => ({ url: {}, fileName: {} }),
  });
  const editor = new Editor({
    element: null,
    extensions: [Document, Paragraph, Text, attachment],
    content: {
      type: 'doc',
      content: [
        { type: 'attachment', attrs: { fileName: 'Report', url: '/files/Q1 report).pdf' } },
      ],
    },
  });
  try {
    assert.equal(createMarkdown(editor), '[Report](</files/Q1 report).pdf>)');
  } finally {
    editor.destroy();
  }
});
