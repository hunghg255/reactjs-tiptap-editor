import { useEditorState } from '@tiptap/react';
import { useEffect, useState } from 'react';

import {
  ActionButton,
  Button,
  IconComponent,
  Input,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Checkbox,
} from '@/components';
import { SearchAndReplace } from '@/extensions/SearchAndReplace/SearchAndReplace';
import { useActive } from '@/hooks/useActive';
import { useButtonProps } from '@/hooks/useButtonProps';
import { useLocale } from '@/locales';
import { useEditorInstance } from '@/store/editor';

export function RichTextSearchAndReplace() {
  const { t } = useLocale();

  const editor = useEditorInstance();
  const buttonProps = useButtonProps(SearchAndReplace.name);

  const {
    icon = undefined,
    tooltip = undefined,
    shortcutKeys = undefined,
    tooltipOptions = {},
    action = undefined,
    isActive = undefined,
  } = buttonProps?.componentProps ?? {};

  const { disabled } = useActive(isActive);

  const [visible, setVisible] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [replaceTerm, setReplaceTerm] = useState('');
  const [caseSensitive, setCaseSensitive] = useState(false);
  const result = useEditorState({
    editor,
    selector: ({ editor }) => {
      const search = editor?.storage.searchAndReplace;
      return search?.results.length ? `${search.resultIndex + 1}/${search.results.length}` : '0/0';
    },
  });

  const onAction = () => {
    if (disabled) return;

    if (action) action();
  };

  const goToSelection = () => {
    if (!editor) return;

    const { results, resultIndex } = editor.storage.searchAndReplace;
    const position = results[resultIndex];

    if (!position) return;
    editor.commands.setTextSelection(position);

    const { node } = editor.view.domAtPos(editor.state.selection.anchor);
    if (node instanceof HTMLElement) node.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  useEffect(() => {
    if (!editor?.storage.searchAndReplace) return;

    editor.commands.resetIndex();
    editor.commands.setSearchTerm(searchTerm);
    editor.commands.setCaseSensitive(caseSensitive);
  }, [editor, searchTerm, caseSensitive]);

  useEffect(() => {
    editor?.commands.setReplaceTerm?.(replaceTerm);
  }, [editor, replaceTerm]);

  const replace = () => {
    editor?.commands?.replace?.();
    goToSelection();
  };

  const next = () => {
    editor?.commands?.nextSearchResult?.();
    goToSelection();
  };

  const previous = () => {
    editor?.commands?.previousSearchResult?.();
    goToSelection();
  };

  const clear = () => {
    setSearchTerm('');
    setReplaceTerm('');
  };

  const replaceAll = () => {
    editor?.commands?.replaceAll?.();
  };

  if (!buttonProps) {
    return <></>;
  }

  return (
    <Popover onOpenChange={setVisible} open={visible}>
      <PopoverTrigger asChild disabled={disabled}>
        <ActionButton
          action={onAction}
          disabled={disabled}
          icon={icon}
          shortcutKeys={shortcutKeys}
          tooltip={tooltip}
          tooltipOptions={tooltipOptions}
        />
      </PopoverTrigger>

      <PopoverContent align='start' className='richtext-w-full' hideWhenDetached side='bottom'>
        <div className='richtext-mb-[6px] richtext-flex richtext-items-center richtext-justify-between'>
          <Label>{t('editor.search.dialog.text')}</Label>

          <span className='richtext-font-semibold'>{result}</span>
        </div>

        <div className='richtext-mb-[10px] richtext-flex richtext-w-full richtext-max-w-sm richtext-items-center richtext-gap-1.5'>
          <Input
            autoFocus
            className='richtext-w-full'
            onChange={(e) => {
              const value = e.currentTarget.value;
              if (value.trim()) setSearchTerm(value);
              else clear();
            }}
            placeholder='Text'
            required
            type='text'
            value={searchTerm}
          />

          <Button className='richtext-flex-1' onClick={previous}>
            <IconComponent name='ChevronUp' />
          </Button>

          <Button className='richtext-flex-1' onClick={next}>
            <IconComponent name='ChevronDown' />
          </Button>

          <Button className='richtext-flex-1' onClick={clear}>
            Clear
          </Button>
        </div>

        <Label className='richtext-mb-[6px]'>{t('editor.replace.dialog.text')}</Label>

        <div className='richtext-mb-[5px] richtext-flex richtext-w-full richtext-max-w-sm richtext-items-center richtext-gap-1.5'>
          <div className='richtext-relative richtext-w-full richtext-max-w-sm richtext-items-center'>
            <Input
              className='richtext-w-80'
              onChange={(e) => setReplaceTerm(e.currentTarget.value)}
              placeholder='Text'
              required
              type='text'
              value={replaceTerm}
            />
          </div>
        </div>

        <div className='richtext-my-[10px] richtext-flex richtext-items-center richtext-gap-1'>
          <Checkbox checked={caseSensitive} onCheckedChange={(v) => setCaseSensitive(v === true)} />

          <Label>{t('editor.replace.caseSensitive')}</Label>
        </div>

        <div className='richtext-flex richtext-items-center richtext-gap-[10px]'>
          <Button className='richtext-flex-1' onClick={replace}>
            {t('editor.replace.dialog.text')}
          </Button>

          <Button className='richtext-flex-1' onClick={replaceAll}>
            {t('editor.replaceAll.dialog.text')}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
