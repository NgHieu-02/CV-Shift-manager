import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';

function useOutsideClose(open, setOpen) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, setOpen]);
  return ref;
}

/** Inline select styled like "Viewing Default ⌄". options: [{ value, label, color? }] */
export default function Dropdown({ label, value, options, onChange, align = 'left', boxed = false }) {
  const [open, setOpen] = useState(false);
  const ref = useOutsideClose(open, setOpen);
  const current = options.find((o) => o.value === value);

  return (
    <div className="dd" ref={ref}>
      {label && <span className="dd-label">{label}</span>}
      <button
        type="button"
        className={`dd-btn${boxed ? ' boxed' : ''}${open ? ' open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {current?.label}
        <Icon name="chevD" size={16} />
      </button>
      {open && (
        <ul className={`dd-menu ${align}`} role="listbox">
          {options.map((o) => (
            <li key={o.value}>
              <button
                type="button"
                role="option"
                aria-selected={o.value === value}
                className={o.value === value ? 'active' : ''}
                onClick={() => { onChange(o.value); setOpen(false); }}
              >
                {o.color && <i className="sw" style={{ background: o.color }} />}
                <span>{o.label}</span>
                {o.value === value && <Icon name="check" size={15} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Icon button that opens a list of actions. items: [{ label, icon, onClick, danger }] */
export function MenuButton({ icon = 'more', title, items }) {
  const [open, setOpen] = useState(false);
  const ref = useOutsideClose(open, setOpen);
  return (
    <div className="dd" ref={ref}>
      <button type="button" className="icon-btn" title={title} aria-label={title} onClick={() => setOpen((o) => !o)}>
        <Icon name={icon} />
      </button>
      {open && (
        <ul className="dd-menu right" role="menu">
          {items.map((it) => (
            <li key={it.label}>
              <button type="button" role="menuitem" className={it.danger ? 'danger' : ''} onClick={() => { setOpen(false); it.onClick(); }}>
                {it.icon && <Icon name={it.icon} size={16} />}
                <span>{it.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
