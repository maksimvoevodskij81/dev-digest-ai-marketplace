import { describe, expect, it } from 'vitest';
import { capitalize } from '../src/text';

describe('capitalize', () => {
  it('upper-cases the first letter', () => {
    // the first letter becomes upper case
    expect(capitalize('hello')).toBe('Hello');
  });
});
