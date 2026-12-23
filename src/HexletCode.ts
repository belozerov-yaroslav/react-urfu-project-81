import Tag, { type Attributes } from './Tag.js';
import escapeHtml from './escapeHtml.js';

interface FormOptions {
  method?: string;
  url?: string;
}

interface InputOptions {
  as?: 'input' | 'textarea';
  label?: string;
  labelHtml?: Attributes;
  [attribute: string]: string | number | Attributes | undefined;
}

type Control =
  | { kind: 'submit'; value: string }
  | {
      kind: 'input' | 'textarea';
      name: string;
      value: string;
      label: string;
      labelHtml: Attributes;
      attributes: Attributes;
    };

class FormBuilder<Template extends object> {
  readonly controls: Control[] = [];

  constructor(private readonly template: Template) {}

  input(name: string, options: InputOptions = {}): void {
    if (!(name in this.template)) {
      throw new Error(`Field '${name}' does not exist in the template.`);
    }

    const {
      as = 'input',
      label = name.charAt(0).toUpperCase() + name.slice(1),
      labelHtml = {},
      ...overrides
    } = options;
    const attributes: Attributes = {};
    for (const [key, value] of Object.entries(overrides)) {
      if (typeof value === 'string' || typeof value === 'number') {
        attributes[key] = value;
      }
    }

    this.controls.push({
      kind: as,
      name,
      value: String(this.template[name as keyof Template] ?? ''),
      label,
      labelHtml: { ...labelHtml },
      attributes,
    });
  }

  submit(value = 'Save'): void {
    this.controls.push({ kind: 'submit', value });
  }
}

function renderControl(control: Control): Tag[] {
  if (control.kind === 'submit') {
    return [new Tag('input', { type: 'submit', value: control.value })];
  }

  const { name, value, label, labelHtml, attributes } = control;
  const caption = new Tag('label', { for: name, ...labelHtml }, escapeHtml(label));
  const field =
    control.kind === 'textarea'
      ? new Tag('textarea', { cols: 20, rows: 40, name, ...attributes }, escapeHtml(value))
      : new Tag('input', { name, type: 'text', value, ...attributes });

  return [caption, field];
}

export default class HexletCode {
  static formFor<Template extends object>(
    template: Template,
    { method = 'post', url = '#' }: FormOptions = {},
    build?: (form: Pick<FormBuilder<Template>, 'input' | 'submit'>) => void,
  ): string {
    const form = new FormBuilder(template);
    build?.(form);

    const lines = form.controls.flatMap(renderControl).map((tag) => `  ${tag}`);
    const content = lines.length > 0 ? `\n${lines.join('\n')}\n` : '';
    return new Tag('form', { action: url, method }, content).toString();
  }
}
