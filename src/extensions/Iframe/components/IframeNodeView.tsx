import { NodeViewWrapper } from '@tiptap/react';
import { Resizable } from 're-resizable';
import { useCallback, useState } from 'react';

import { Button, Input } from '@/components/ui';
import { Iframe } from '@/extensions/Iframe/Iframe';
import { getServiceSrc } from '@/extensions/Iframe/utils';
import { cn } from '@/lib/utils';
import { useLocale } from '@/locales';
import { useEditableEditor } from '@/store/store';

import styles from './index.module.scss';
import type { NodeViewProps } from '@tiptap/react';

function IframeNodeView({ editor, node, updateAttributes }: NodeViewProps) {
  const { t } = useLocale();
  const isEditable = useEditableEditor();

  const { src, width, height } = node.attrs;

  const [originalLink, setOriginalLink] = useState<string>('');

  function handleConfirm() {
    if (!originalLink) {
      return;
    }

    const urlFormat = getServiceSrc(originalLink);

    editor
      .chain()
      .updateAttributes(Iframe.name, {
        src: (typeof urlFormat === 'string' ? urlFormat : urlFormat.src) || originalLink,
      })
      .setNodeSelection(editor.state.selection.from)
      .focus()
      .run();
  }

  const onResize = useCallback(
    (size: { width: number | string; height: number | string }) => {
      updateAttributes({ width: size.width, height: size.height });
    },
    [updateAttributes]
  );

  return (
    <NodeViewWrapper>
      {!src && (
        <div className='richtext-mx-auto richtext-my-[12px] richtext-flex richtext-max-w-[600px] richtext-items-center richtext-justify-center richtext-gap-[10px] richtext-rounded-[12px] richtext-border richtext-border-solid richtext-border-border richtext-p-[10px]'>
          <Input
            autoFocus
            className='richtext-flex-1'
            onInput={(e) => setOriginalLink(e.currentTarget.value)}
            placeholder={t('editor.iframe.dialog.placeholder')}
            type='url'
            value={originalLink}
          />

          <Button className='richtext-w-[60px]' onClick={handleConfirm}>
            {t('editor.ok')}
          </Button>
        </div>
      )}

      {src && (
        <Resizable
          size={{
            width: Number.parseInt(width),
            height: Number.parseInt(height),
          }}
          onResizeStop={(e, direction, ref, d) => {
            onResize({
              width: Number.parseInt(width) + d.width,
              height: Number.parseInt(height) + d.height,
            });
          }}
        >
          <div className={cn(styles.wrap, 'render-wrapper')}>
            <div
              className={styles.innerWrap}
              style={{ pointerEvents: !isEditable ? 'auto' : 'none' }}
            >
              <iframe className='richtext-my-[12px]' src={src}></iframe>
            </div>
          </div>
        </Resizable>
      )}
    </NodeViewWrapper>
  );
}

export default IframeNodeView;
