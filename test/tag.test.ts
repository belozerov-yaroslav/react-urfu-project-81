import { expect, test } from 'vitest';
import { Tag } from '../src/index.js';

test.each([
  ['br', new Tag('br'), '<br>'],
  ['img', new Tag('img', { src: 'path/to/image' }), '<img src="path/to/image">'],
  [
    'input',
    new Tag('input', { type: 'submit', value: 'Save' }),
    '<input type="submit" value="Save">',
  ],
  ['uppercase BR', new Tag('BR'), '<BR>'],
  ['label', new Tag('label', {}, 'Email'), '<label>Email</label>'],
  [
    'label with for',
    new Tag('label', { for: 'email' }, 'Email'),
    '<label for="email">Email</label>',
  ],
  ['empty div', new Tag('div'), '<div></div>'],
])('renders %s', (_description, tag, expected) => {
  expect(tag.toString()).toBe(expected);
});

test('escapes attribute values while keeping nested markup', () => {
  const child = new Tag('br');
  const tag = new Tag('div', { title: `"A & B" < > 'C'`, tabindex: 0 }, child.toString());

  expect(tag.toString()).toBe(
    '<div title="&quot;A &amp; B&quot; &lt; &gt; &#39;C&#39;" tabindex="0"><br></div>',
  );
});
