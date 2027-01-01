import { isList } from '@tiptap/core';
import { AllSelection, TextSelection } from '@tiptap/pm/state';

import type { IndentOptions } from '@/extensions/Indent';
import type { Command, Editor } from '@tiptap/core';
import type { Transaction } from '@tiptap/pm/state';

export const enum IndentProps {
  max = 7,
  min = 0,

  more = 1,
  less = -1,
}

export function clamp(val: number, min: number, max: number): number {
  if (val < min) {
    return min;
  }
  if (val > max) {
    return max;
  }
  return val;
}
function updateIndentLevel(
  tr: Transaction,
  delta: number,
  options: IndentOptions,
  editor: Editor
): Transaction {
  const { doc, selection } = tr;

  if (!doc || !selection) {
    return tr;
  }

  if (!(selection instanceof TextSelection || selection instanceof AllSelection)) {
    return tr;
  }

  const { from, to } = selection;

  doc.nodesBetween(from, to, (node, pos) => {
    const nodeType = node.type;

    if (options.types.includes(nodeType.name)) {
      tr = setNodeIndentMarkup(tr, pos, delta, options);
      return false;
    } else if (isList(node.type.name, editor.extensionManager.extensions)) {
      return false;
    }
    return true;
  });

  return tr;
}

export function setNodeIndentMarkup(
  tr: Transaction,
  pos: number,
  delta: number,
  { minIndent, maxIndent }: Pick<IndentOptions, 'minIndent' | 'maxIndent'>
): Transaction {
  if (!tr.doc) {
    return tr;
  }

  const node = tr.doc.nodeAt(pos);
  if (!node) {
    return tr;
  }

  const indent = clamp((node.attrs.indent || 0) + delta, minIndent, maxIndent);

  if (indent === node.attrs.indent) {
    return tr;
  }

  const nodeAttrs = {
    ...node.attrs,
    indent,
  };

  return tr.setNodeMarkup(pos, node.type, nodeAttrs, node.marks);
}

export function createIndentCommand(delta: number, options: IndentOptions): Command {
  return ({ state, dispatch, editor }) => {
    const { selection } = state;
    let { tr } = state;
    tr = tr.setSelection(selection);
    tr = updateIndentLevel(tr, delta, options, editor);

    if (tr.docChanged) {
      if (dispatch) dispatch(tr);
      return true;
    }

    return false;
  };
}
