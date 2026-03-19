/**
 * Tests for CLI Commit
 * @package cli-commit
 */

import { describe, it, expect } from 'vitest';
import { 
  buildCommitMessage, 
  validateCommitMessage, 
  parseCommitMessage,
  formatCommitPreview,
  getCommitTypeList 
} from '../src/utils/commit-builder.js';

describe('commit-builder', () => {
  describe('buildCommitMessage', () => {
    it('should build basic commit message', () => {
      const result = buildCommitMessage({
        type: 'feat',
        message: 'add new feature',
      });
      expect(result).toBe('feat: add new feature');
    });

    it('should build commit with scope', () => {
      const result = buildCommitMessage({
        type: 'fix',
        scope: 'api',
        message: 'resolve CORS issue',
      });
      expect(result).toBe('fix(api): resolve CORS issue');
    });

    it('should build breaking change commit', () => {
      const result = buildCommitMessage({
        type: 'feat',
        message: 'change API',
        breaking: true,
      });
      expect(result).toContain('feat!: change API');
      expect(result).toContain('BREAKING CHANGE');
    });

    it('should build commit with body', () => {
      const result = buildCommitMessage({
        type: 'feat',
        message: 'add feature',
        body: 'This is the body',
      });
      expect(result).toContain('This is the body');
    });

    it('should build commit with footer', () => {
      const result = buildCommitMessage({
        type: 'fix',
        message: 'fix bug',
        footer: 'Closes #123',
      });
      expect(result).toContain('Closes #123');
    });
  });

  describe('validateCommitMessage', () => {
    it('should validate correct commit message', () => {
      const result = validateCommitMessage('feat: add new feature');
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should validate commit with scope', () => {
      const result = validateCommitMessage('fix(api): resolve issue');
      expect(result.valid).toBe(true);
    });

    it('should validate breaking change', () => {
      const result = validateCommitMessage('feat!: breaking change');
      expect(result.valid).toBe(true);
    });

    it('should reject invalid type', () => {
      const result = validateCommitMessage('invalid: some message');
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should reject empty message', () => {
      const result = validateCommitMessage('');
      expect(result.valid).toBe(false);
    });

    it('should add warning for subject ending with period', () => {
      const result = validateCommitMessage('feat: add feature.');
      expect(result.valid).toBe(true);
      expect(result.warnings.some(w => w.includes('period'))).toBe(true);
    });
  });

  describe('parseCommitMessage', () => {
    it('should parse basic commit', () => {
      const result = parseCommitMessage('feat: add feature');
      expect(result?.type).toBe('feat');
      expect(result?.message).toBe('add feature');
    });

    it('should parse commit with scope', () => {
      const result = parseCommitMessage('fix(api): resolve issue');
      expect(result?.type).toBe('fix');
      expect(result?.scope).toBe('api');
      expect(result?.message).toBe('resolve issue');
    });

    it('should parse breaking change', () => {
      const result = parseCommitMessage('feat!: breaking change');
      expect(result?.type).toBe('feat');
      expect(result?.breaking).toBe(true);
    });

    it('should return null for invalid format', () => {
      const result = parseCommitMessage('invalid format');
      expect(result).toBeNull();
    });
  });

  describe('getCommitTypeList', () => {
    it('should return all commit types', () => {
      const types = getCommitTypeList();
      expect(types.length).toBeGreaterThan(0);
      expect(types.some(t => t.type === 'feat')).toBe(true);
      expect(types.some(t => t.type === 'fix')).toBe(true);
    });

    it('should have required properties', () => {
      const types = getCommitTypeList();
      const type = types[0];
      expect(type).toHaveProperty('type');
      expect(type).toHaveProperty('label');
      expect(type).toHaveProperty('description');
      expect(type).toHaveProperty('emoji');
    });
  });
});

describe('Validation Tests', () => {
  it('should validate all conventional commit types', () => {
    const types = ['feat', 'fix', 'docs', 'style', 'refactor', 'perf', 'test', 'build', 'ci', 'chore'];
    types.forEach(type => {
      const result = validateCommitMessage(`${type}: test message`);
      expect(result.valid).toBe(true);
    });
  });

  it('should handle multiline messages', () => {
    const message = `feat: add feature

This is the body of the commit message.

Closes #123`;
    const result = validateCommitMessage(message);
    expect(result.valid).toBe(true);
  });
});
