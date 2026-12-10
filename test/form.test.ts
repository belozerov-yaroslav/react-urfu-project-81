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

test('escapes field names and values in labels, textareas and attributes', () => {
  const template = { 'job&level': 'A & B < C', name: '"rob"' };
  const actual = HexletCode.formFor(template, { method: 'post' }, (form) => {
    form.input('job&level', { as: 'textarea' });
    form.input('name');
    form.submit('Save & close');
  });

  expect(actual).toMatch(/^<form action="#" method="post">/);
  expect(actual).toContain('<label for="job&amp;level">Job&amp;level</label>');
  expect(actual).toContain(
    '<textarea cols="20" rows="40" name="job&amp;level">A &amp; B &lt; C</textarea>',
  );
  expect(actual).toContain('<input name="name" type="text" value="&quot;rob&quot;">');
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

test('rejects a field missing from a dynamic template', () => {
  const template: Record<string, string> = { name: 'rob' };

  expect(() => HexletCode.formFor(template, {}, (form) => form.input('job'))).toThrow(
    'Unknown form field: job',
  );
});
