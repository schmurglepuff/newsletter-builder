export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs?: Record<string, string>,
  children?: (Node | string)[],
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'className') element.className = v;
      else element.setAttribute(k, v);
    }
  }
  if (children) {
    for (const child of children) {
      element.append(typeof child === 'string' ? document.createTextNode(child) : child);
    }
  }
  return element;
}

export function labeledInput(
  label: string,
  type: string,
  value: string,
  onChange: (val: string) => void,
  attrs?: Record<string, string>,
): HTMLElement {
  const wrap = el('div', { className: 'prop-field' });
  const lbl = el('label', {}, [label]);
  const input = el('input', { type, value, ...attrs });
  input.addEventListener('input', () => onChange(input.value));
  wrap.append(lbl, input);
  return wrap;
}

export function labeledSelect(
  label: string,
  options: { value: string; label: string }[],
  current: string,
  onChange: (val: string) => void,
): HTMLElement {
  const wrap = el('div', { className: 'prop-field' });
  const lbl = el('label', {}, [label]);
  const select = el('select');
  for (const opt of options) {
    const o = el('option', { value: opt.value }, [opt.label]);
    if (opt.value === current) o.selected = true;
    select.append(o);
  }
  select.addEventListener('change', () => onChange(select.value));
  wrap.append(lbl, select);
  return wrap;
}

export function labeledColor(
  label: string,
  value: string,
  onChange: (val: string) => void,
): HTMLElement {
  const wrap = el('div', { className: 'prop-field prop-color' });
  const lbl = el('label', {}, [label]);
  const input = el('input', { type: 'color', value });
  input.addEventListener('input', () => onChange(input.value));
  wrap.append(lbl, input);
  return wrap;
}

export function labeledRange(
  label: string,
  value: number,
  min: number,
  max: number,
  onChange: (val: number) => void,
): HTMLElement {
  const wrap = el('div', { className: 'prop-field' });
  const lbl = el('label', {}, [`${label}: ${value}`]);
  const input = el('input', {
    type: 'range',
    value: String(value),
    min: String(min),
    max: String(max),
  });
  input.addEventListener('input', () => {
    const v = Number(input.value);
    lbl.textContent = `${label}: ${v}`;
    onChange(v);
  });
  wrap.append(lbl, input);
  return wrap;
}
