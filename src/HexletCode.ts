import Tag from './Tag.js';
import escapeHtml from './escapeHtml.js';

interface FormOptions {
  method?: string;
  url?: string;
}

interface InputOptions {
  as?: 'input' | 'textarea';
  [attribute: string]: string | number | undefined;
}

class FormBuilder<Template extends object> {
  private readonly tags: Tag[] = [];

  constructor(private readonly template: Template) {}

  input(name: string, { as = 'input', ...overrides }: InputOptions = {}): void {
    if (!(name in this.template)) {
      throw new Error(`Field '${name}' does not exist in the template.`);
    }

    const value = String(this.template[name as keyof Template] ?? '');
    const attributes = Object.fromEntries(
      Object.entries(overrides).filter(
        (entry): entry is [string, string | number] => entry[1] !== undefined,
      ),
    );
    const field =
      as === 'textarea'
        ? new Tag('textarea', { cols: 20, rows: 40, name, ...attributes }, escapeHtml(value))
        : new Tag('input', { name, type: 'text', value, ...attributes });

    this.tags.push(field);
  }

  submit(value: string): void {
    this.tags.push(new Tag('input', { type: 'submit', value }));
  }

  render(url: string, method: string): string {
    const lines = this.tags.map((tag) => `  ${tag}`);
    const content = lines.length > 0 ? `\n${lines.join('\n')}\n` : '';

    return new Tag('form', { action: url, method }, content).toString();
  }
}

export default class HexletCode {
  static formFor<Template extends object>(
    template: Template,
    { method = 'post', url = '#' }: FormOptions = {},
    build?: (form: Pick<FormBuilder<Template>, 'input' | 'submit'>) => void,
  ): string {
    const form = new FormBuilder(template);
    build?.(form);

    return form.render(url, method);
  }
}
