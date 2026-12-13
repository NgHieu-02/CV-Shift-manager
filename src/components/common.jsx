// Small shared building blocks.
// STATUS labels are Japanese source text: show them with t(STATUS[x].label).
import Reveal from './Reveal';
import Icon from './Icon';
import { tData } from '../i18n';

export function Avatar({ staff, size = 36 }) {
  return (
    <span className="avatar" style={{ width: size, height: size, background: staff?.color || '#9aa1a9', fontSize: size * 0.42 }}>
      {staff?.name?.[0] || '?'}
    </span>
  );
}

export function PageHeader({ title, sub, actions }) {
  return (
    <Reveal className="page-head">
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </Reveal>
  );
}

export function Kpi({ icon, label, value, unit, sub, delay = 0, tone }) {
  return (
    <Reveal className={`kpi${tone ? ' ' + tone : ''}`} delay={delay}>
      <span className="kpi-ic"><Icon name={icon} /></span>
      <div>
        <span className="kpi-label">{label}</span>
        <strong>{value}{unit && <em>{unit}</em>}</strong>
        {sub && <small>{sub}</small>}
      </div>
    </Reveal>
  );
}

export function PosTag({ pos }) {
  if (!pos) return <span className="pos-tag">—</span>;
  return (
    <span className="pos-tag">
      <i style={{ background: pos.color }} />
      {tData(pos.name)}
    </span>
  );
}

export const Field = ({ label, children, className = '' }) => (
  <label className={`field ${className}`}>
    <span>{label}</span>
    {children}
  </label>
);

export function Segmented({ value, options, onChange }) {
  return (
    <div className="seg" role="tablist">
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={value === o.value} className={value === o.value ? 'active' : ''} onClick={() => onChange(o.value)}>
          {o.label}
          {o.count != null && <em>{o.count}</em>}
        </button>
      ))}
    </div>
  );
}

export const STATUS = {
  pending: { label: '未承認', cls: 'b-pending' },
  approved: { label: '承認済み', cls: 'b-approved' },
  rejected: { label: '却下', cls: 'b-rejected' },
};

export function ColorPicker({ colors, value, onChange }) {
  return (
    <div className="swatches">
      {colors.map((c) => (
        <button key={c} type="button" className={`swatch${c === value ? ' active' : ''}`} style={{ background: c }} onClick={() => onChange(c)} aria-label={c}>
          {c === value && <Icon name="check" size={14} />}
        </button>
      ))}
    </div>
  );
}
