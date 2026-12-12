import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { loadFonts } from '../themes/loadFonts';
import { FONT_OPTIONS, FONT_ROLE_LABELS, fontsHref, fontStack, type FontRole } from '../themes/fonts';

/**
 * A dropdown of the fonts offered for one role (FONT_OPTIONS), each option drawn in its own face
 * with a sample line, so it can be judged before it's picked. Hovering or arrowing onto an option
 * calls onPreview, so the theme's sample can show it too; closing without a pick previews nothing.
 */
export function FontPicker({
  role,
  value,
  onChange,
  onPreview,
}: {
  role: FontRole;
  value: string;
  onChange: (name: string) => void;
  onPreview: (name: string | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const options = FONT_OPTIONS[role];
  const { name: label, sample } = FONT_ROLE_LABELS[role];

  // Every option's face, once the list is first opened.
  useEffect(() => {
    if (open) loadFonts(fontsHref(options.map((o) => o.name)));
  }, [open, options]);

  // Close on a click elsewhere.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close();
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  });

  function close(focusButton = false) {
    setOpen(false);
    onPreview(null);
    if (focusButton) rootRef.current?.querySelector<HTMLButtonElement>('.font-picker__button')?.focus();
  }

  function openList() {
    setOpen(true);
    // Focus the current choice once the list is drawn.
    requestAnimationFrame(() => {
      rootRef.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus();
    });
  }

  function onListKey(e: KeyboardEvent<HTMLDivElement>) {
    const items = [...(rootRef.current?.querySelectorAll<HTMLButtonElement>('[role="option"]') ?? [])];
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = e.key === 'ArrowDown' ? Math.min(at + 1, items.length - 1) : Math.max(at - 1, 0);
      items[next]?.focus();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      close(true);
    } else if (e.key === 'Tab') {
      close();
    }
  }

  return (
    <div className="font-picker" ref={rootRef}>
      <span className="font-picker__label" id={`${listId}-label`}>
        {label}
      </span>
      <button
        type="button"
        className="font-picker__button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={`${listId}-label ${listId}-value`}
        onClick={() => (open ? close() : openList())}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && !open) {
            e.preventDefault();
            openList();
          }
        }}
      >
        <span id={`${listId}-value`} style={{ fontFamily: fontStack(role, value) }}>
          {value}
        </span>
        <span className="font-picker__caret" aria-hidden="true">
          ▾
        </span>
      </button>
      {open && (
        <div
          className="font-picker__list"
          role="listbox"
          id={listId}
          aria-labelledby={`${listId}-label`}
          onKeyDown={onListKey}
          onPointerLeave={() => onPreview(null)}
        >
          {options.map(({ name }) => (
            <button
              key={name}
              type="button"
              role="option"
              aria-selected={name === value}
              className="font-picker__option"
              onPointerEnter={() => onPreview(name)}
              onFocus={() => onPreview(name)}
              onClick={() => {
                onChange(name);
                close(true);
              }}
            >
              <span className="font-picker__sample" style={{ fontFamily: fontStack(role, name) }}>
                {sample}
              </span>
              <span className="font-picker__name">{name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
