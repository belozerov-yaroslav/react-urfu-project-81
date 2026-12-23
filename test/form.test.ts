import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import HexletCode from '../src/index.js';

const template = { name: 'rob', job: 'hexlet', gender: 'm' };

test('builds the example form in the order of the callback calls', () => {
  const expected = readFileSync(new URL('./__fixtures__/user-form.html', import.meta.url), 'utf8');

  const actual = HexletCode.formFor(template, { method: 'post', url: '/users' }, (form) => {
    form.input('name');
    form.input('job', { as: 'textarea' });
    form.submit('Wow');
  });

  expect(actual).toBe(expected.trimEnd());
});

test('keeps label options on the label and defaults the submit text to Save', () => {
  const expected = readFileSync(
    new URL('./__fixtures__/custom-label.html', import.meta.url),
    'utf8',
  );

  const actual = HexletCode.formFor(template, { method: 'post' }, (form) => {
    form.input('job', { label: 'Profession', labelHtml: { class: 'label-lg' } });
    form.submit();
  });

  expect(actual).toBe(expected.trimEnd());
});

test('escapes label text and attributes independently of field attributes', () => {
  const actual = HexletCode.formFor(template, {}, (form) => {
    form.input('job', {
      as: 'textarea',
      label: 'Role & <team>',
      labelHtml: { title: '"Position"', class: 'caption' },
      class: 'description',
    });
  });

  expect(actual).toContain(
    '<label for="job" title="&quot;Position&quot;" class="caption">Role &amp; &lt;team&gt;</label>',
  );
  expect(actual).toContain(
    '<textarea cols="20" rows="40" name="job" class="description">hexlet</textarea>',
  );
});

test('adds custom attributes to a text field', () => {
  const expected = readFileSync(
    new URL('./__fixtures__/text-fields.html', import.meta.url),
    'utf8',
  );

  const actual = HexletCode.formFor(template, {}, (form) => {
    form.input('name', { class: 'user-input' });
    form.input('job');
  });

  expect(actual).toBe(expected.trimEnd());
});

test.each([
  [
    'default dimensions',
    { as: 'textarea' } as const,
    '<textarea cols="20" rows="40" name="job">hexlet</textarea>',
  ],
  [
    'custom dimensions',
    { as: 'textarea', rows: 50, cols: 50 } as const,
    '<textarea cols="50" rows="50" name="job">hexlet</textarea>',
  ],
])('renders a textarea with %s', (_description, options, expected) => {
  expect(HexletCode.formFor(template, { url: '#' }, (form) => form.input('job', options))).toBe(
    `<form action="#" method="post">\n  <label for="job">Job</label>\n  ${expected}\n</form>`,
  );
});

test('supports explicit input attributes and falls back for undefined options', () => {
  const actual = HexletCode.formFor(template, {}, (form) => {
    form.input('name', { as: 'input', type: 'password', value: undefined });
    form.input('job', { as: 'textarea', cols: undefined, rows: 10, class: 'long-text' });
  });

  expect(actual).toContain('<input name="name" type="password" value="rob">');
  expect(actual).toContain(
    '<textarea cols="20" rows="10" name="job" class="long-text">hexlet</textarea>',
  );
});

test.each([
  ['default attributes', {}, '<form action="#" method="post"></form>'],
  ['a custom URL', { url: '/users' }, '<form action="/users" method="post"></form>'],
  ['an explicit method', { method: 'get' }, '<form action="#" method="get"></form>'],
])('renders an empty form with %s', (_description, options, expected) => {
  expect(HexletCode.formFor(template, options, () => undefined)).toBe(expected);
});

test('uses defaults when options and callback are omitted', () => {
  expect(HexletCode.formFor(template)).toBe('<form action="#" method="post"></form>');
});

test('escapes field names and values in textareas and attributes', () => {
  const template = { 'job&level': 'A & B < C', name: '"rob"' };
  const actual = HexletCode.formFor(template, { method: 'post' }, (form) => {
    form.input('job&level', { as: 'textarea' });
    form.input('name', { title: 'A & B' });
    form.submit('Save & close');
  });

  expect(actual).toMatch(/^<form action="#" method="post">/);
  expect(actual).toContain('<label for="job&amp;level">Job&amp;level</label>');
  expect(actual).toContain(
    '<textarea cols="20" rows="40" name="job&amp;level">A &amp; B &lt; C</textarea>',
  );
  expect(actual).toContain(
    '<input name="name" type="text" value="&quot;rob&quot;" title="A &amp; B">',
  );
  expect(actual).toContain('<input type="submit" value="Save &amp; close">');
});

test('renders null as an empty value and preserves zero', () => {
  const actual = HexletCode.formFor({ name: null, count: 0 }, {}, (form) => {
    form.input('name');
    form.input('count');
  });

  expect(actual).toContain('<input name="name" type="text" value="">');
  expect(actual).toContain('<input name="count" type="text" value="0">');
});

test('rejects a field missing from the template', () => {
  expect(() =>
    HexletCode.formFor(template, { url: '/users' }, (form) => {
      form.input('name');
      form.input('job', { as: 'textarea' });
      form.input('age');
    }),
  ).toThrow(new Error("Field 'age' does not exist in the template."));
});
