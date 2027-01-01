import { Extension } from '@tiptap/core';

import { IndentProps, createIndentCommand } from '@/utils/indent';

import type { GeneralOptions } from '@/types';

export * from './components/RichTextIndent';

export interface IndentOptions extends GeneralOptions<IndentOptions> {
  types: string[];
  minIndent: number;
  maxIndent: number;
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    indent: {
      /**
       * Set the indent attribute
       */
      indent: () => ReturnType;
      /**
       * Set the outdent attribute
       */
      outdent: () => ReturnType;
    };
  }
}

export const Indent = /* @__PURE__ */ Extension.create<IndentOptions>({
  name: 'richtextIndentOutdent',
  //@ts-expect-error
  addOptions() {
    return {
      ...this.parent?.(),
      types: ['paragraph', 'heading', 'blockquote'],
      minIndent: IndentProps.min,
      maxIndent: IndentProps.max,
      button({ editor, t, extension }) {
        return {
          componentProps: {
            indent: {
              action: () => {
                editor.commands.indent();
              },
              shortcutKeys: extension.options.shortcutKeys?.[0] ?? ['Tab'],
              icon: 'IndentIncrease',
              tooltip: t('editor.indent.tooltip'),
            },
            outdent: {
              action: () => {
                editor.commands.outdent();
              },
              shortcutKeys: extension.options.shortcutKeys?.[1] ?? ['Shift', 'Tab'],
              icon: 'IndentDecrease',
              tooltip: t('editor.outdent.tooltip'),
            },
          },
        };
      },
    };
  },

  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          indent: {
            default: 0,
            parseHTML: (element) => {
              const identAttr = element.dataset.indent;
              return (identAttr ? Number.parseInt(identAttr, 10) : 0) || 0;
            },
            renderHTML: (attributes) => {
              if (!attributes.indent) {
                return {};
              }
              // The bundled stylesheet only covers the default indent levels.
              if (attributes.indent > IndentProps.max) {
                return {
                  'data-indent': attributes.indent,
                  style: `text-indent: ${attributes.indent * 2}em`,
                };
              }
              return { 'data-indent': attributes.indent };
            },
          },
        },
      },
    ];
  },

  addCommands() {
    return {
      indent: () => createIndentCommand(IndentProps.more, this.options),
      outdent: () => createIndentCommand(IndentProps.less, this.options),
    };
  },

  addKeyboardShortcuts() {
    return {
      Tab: () => this.editor.commands.indent(),
      'Shift-Tab': () => this.editor.commands.outdent(),
    };
  },
});
