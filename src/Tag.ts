import escapeHtml from './escapeHtml.js';

const voidTags = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
]);

export type Attributes = Record<string, string | number>;

export default class Tag {
  constructor(
    private readonly name: string,
    private readonly attributes: Attributes = {},
    private readonly content = '',
  ) {}

  toString(): string {
    const attributes = Object.entries(this.attributes).map(
      ([name, value]) => `${name}="${escapeHtml(String(value))}"`,
    );
    const openingTag = `<${[this.name, ...attributes].join(' ')}>`;

    if (voidTags.has(this.name.toLowerCase())) {
      return openingTag;
    }

    return `${openingTag}${this.content}</${this.name}>`;
  }
}
