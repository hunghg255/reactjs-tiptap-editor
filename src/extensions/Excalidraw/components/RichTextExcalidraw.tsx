import { useCallback, useEffect, useState, useMemo } from 'react';

import { ActionButton } from '@/components/ActionButton';
import { useListener } from '@/components/ReactBus';
import { Button } from '@/components/ui';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useToggleActive } from '@/hooks/useActive';
import { useButtonProps } from '@/hooks/useButtonProps';
import { useExtension } from '@/hooks/useExtension';
import { useLocale } from '@/locales';
import { useEditorInstance } from '@/store/editor';
import { EVENTS } from '@/utils/customEvents/events.constant';

import { Excalidraw as ExcalidrawExtension } from '../Excalidraw';

import type { IExcalidrawAttrs } from '../Excalidraw';
import type {
  ExcalidrawProps,
  ExcalidrawImperativeAPI,
  ExcalidrawInitialDataState,
} from '@excalidraw/excalidraw/types';

export function RichTextExcalidraw() {
  const { t } = useLocale();
  const editor = useEditorInstance();

  const buttonProps = useButtonProps(ExcalidrawExtension.name);

  const extension = useExtension(ExcalidrawExtension.name);

  const { tooltipOptions = {}, isActive = undefined } = buttonProps?.componentProps ?? {};

  const { editorDisabled } = useToggleActive(isActive);

  const excalidrawOptions = useMemo(() => {
    return extension?.options || {};
  }, [extension]);

  const [Excalidraw, setExcalidraw] = useState<
    typeof import('@excalidraw/excalidraw').Excalidraw | null
  >(null);
  const [data, setData] = useState<ExcalidrawInitialDataState>({});
  const [initialData, setInitialData] = useState<ExcalidrawInitialDataState>({
    elements: [],
    appState: { isLoading: false },
    files: {},
  });
  const [visible, toggleVisible] = useState(false);
  const [loading, toggleLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const renderEditor = useCallback(
    (div: HTMLDivElement | null) => {
      if (!div) return;

      import('@excalidraw/excalidraw')
        .then((res) => {
          setExcalidraw(() => res.Excalidraw);
        })
        .catch(setError)
        .finally(() => toggleLoading(false));
    },
    [toggleLoading]
  );

  const renderExcalidraw = useCallback((app: ExcalidrawImperativeAPI) => {
    setTimeout(() => {
      app.refresh();
    });
  }, []);

  const onChange = useCallback<NonNullable<ExcalidrawProps['onChange']>>(
    (elements, appState, files) => {
      setData({
        elements,
        appState: { isLoading: false },
        files,
      });
    },
    []
  );

  const save = useCallback(() => {
    if (!Excalidraw) {
      toggleVisible(false);
      return;
    }

    editor.chain().focus().setExcalidraw({ data }).run();
    toggleVisible(false);
  }, [Excalidraw, editor, data, toggleVisible]);

  const handler = (data: IExcalidrawAttrs) => {
    toggleVisible(true);
    if (data?.data) setInitialData(data?.data);
  };

  const EVENT_ID = EVENTS.EXCALIDRAW(editor.id);

  useListener(handler, [EVENT_ID]);

  useEffect(() => {
    if (!loading && Excalidraw && visible) {
      // delay to let animations & DOM settle
      setTimeout(() => {
        window.dispatchEvent(new Event('resize'));
      }, 400);
    }
  }, [loading, Excalidraw, visible]);

  return (
    <Dialog onOpenChange={toggleVisible} open={visible}>
      <DialogTrigger asChild>
        <ActionButton
          disabled={editorDisabled}
          icon='Excalidraw'
          tooltip='Excalidraw'
          tooltipOptions={tooltipOptions}
          action={() => {
            if (editorDisabled) return;
            toggleVisible(true);
          }}
        />
      </DialogTrigger>

      <DialogContent className='richtext-z-[99999] !richtext-max-w-[1300px]'>
        <DialogTitle>{t('editor.excalidraw.dialog.title')}</DialogTitle>

        <div style={{ height: '100%', borderWidth: 1 }}>
          {loading && <p>{t('editor.loading')}</p>}

          {error && <p>{(error instanceof Error && error.message) || t('editor.error')}</p>}

          <div ref={renderEditor} style={{ width: '100%', height: 600 }}>
            {!loading && !error && Excalidraw ? (
              <Excalidraw
                initialData={initialData}
                langCode='en'
                onChange={onChange}
                excalidrawAPI={renderExcalidraw}
                {...excalidrawOptions.excalidrawProps}
              />
            ) : null}
          </div>
        </div>

        <DialogFooter>
          <Button disabled={!Excalidraw} onClick={save} type='button'>
            {t('editor.saveChanges')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
