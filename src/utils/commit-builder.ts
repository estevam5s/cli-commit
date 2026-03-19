/**
 * Commit message builder and validator
 * @package cli-commit
 */

import { COMMIT_TYPES, DEFAULT_COMMITLINT_CONFIG } from '../config/commit-config.js';
import type { CommitOptions, CommitType, ValidationResult, CommitlintConfig } from '../types/index.js';
import { Colors } from './colors.js';

export function buildCommitMessage(options: CommitOptions, config: CommitlintConfig = DEFAULT_COMMITLINT_CONFIG): string {
  const { type, scope, message, body, footer, breaking } = options;
  
  // Auto-convert first char to lowercase for conventional commits
  let normalizedMessage = message;
  if (message && message.length > 0) {
    normalizedMessage = message.charAt(0).toLowerCase() + message.slice(1);
  }
  
  // Build header: type(scope): message
  let header = type;
  
  if (scope && scope.trim()) {
    header += `(${scope.trim()})`;
  }
  
  if (breaking) {
    header += '!';
  }
  
  header += `: ${normalizedMessage.trim()}`;
  
  // Validate header length
  if (header.length > config.maxHeaderLength) {
    console.warn(Colors.warning(`Warning: Header exceeds ${config.maxHeaderLength} characters (current: ${header.length})`));
  }
  
  // Build full message
  const parts: string[] = [header];
  
  // Add body if provided
  if (body && body.trim()) {
    parts.push('');
    parts.push(body.trim());
  }
  
  // Add footer (breaking change or issue reference)
  if (footer && footer.trim()) {
    parts.push('');
    parts.push(footer.trim());
  }
  
  // Add BREAKING CHANGE footer if breaking flag is set
  if (breaking && !footer?.toLowerCase().includes('breaking change')) {
    parts.push('');
    parts.push('BREAKING CHANGE: This commit introduces breaking changes');
  }
  
  return parts.join('\n');
}

export function parseCommitMessage(message: string): CommitOptions | null {
  // Pattern: type(scope)!: message
  const pattern = /^(\w+)(?:\(([^)]+)\))?(!)?:\s*(.+)$/s;
  const match = message.match(pattern);
  
  if (!match) {
    return null;
  }
  
  const [, type, scope, breaking, messagePart] = match;
  
  // Check if type is valid
  if (!COMMIT_TYPES[type]) {
    return null;
  }
  
  const options: CommitOptions = {
    type: type as CommitType,
    message: messagePart.trim(),
    breaking: !!breaking,
  };
  
  if (scope) {
    options.scope = scope.trim();
  }
  
  // Parse body and footer
  const lines = message.split('\n').slice(1);
  const bodyLines: string[] = [];
  const footerLines: string[] = [];
  let inFooter = false;
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      continue;
    }
    
    if (trimmed.startsWith('BREAKING CHANGE') || /^[\w-]+:\s*/.test(trimmed)) {
      inFooter = true;
    }
    
    if (inFooter) {
      footerLines.push(trimmed);
    } else {
      bodyLines.push(trimmed);
    }
  }
  
  if (bodyLines.length > 0) {
    options.body = bodyLines.join('\n');
  }
  
  if (footerLines.length > 0) {
    options.footer = footerLines.join('\n');
  }
  
  return options;
}

export function validateCommitMessage(message: string, config: CommitlintConfig = DEFAULT_COMMITLINT_CONFIG): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  if (!message || message.trim().length === 0) {
    errors.push('Commit message is empty');
    return { valid: false, errors, warnings };
  }
  
  const lines = message.split('\n');
  const header = lines[0];
  
  // Check header format
  const headerPattern = /^(\w+)(?:\(([^)]+)\))?(!)?:\s*(.+)$/;
  const headerMatch = header.match(headerPattern);
  
  if (!headerMatch) {
    errors.push('Invalid commit header format. Expected: type(scope)!: message');
    return { valid: false, errors, warnings };
  }
  
  const [, type, scope, breaking, subject] = headerMatch;
  
  // Validate type
  if (!COMMIT_TYPES[type]) {
    errors.push(`Invalid commit type: "${type}". Valid types: ${Object.keys(COMMIT_TYPES).join(', ')}`);
  }
  
  // Validate scope
  const scopes = config.scopes || [];
  if (scope) {
    if (!config.allowCustomScopes && scopes.length > 0 && !scopes.includes(scope)) {
      errors.push(`Invalid scope: "${scope}". Valid scopes: ${scopes.join(', ')}`);
    }
  } else if (!config.allowEmptyScopes && scopes.length > 0) {
    warnings.push('Scope is empty but scopes are defined in config');
  }
  
  // Validate subject
  if (!subject || subject.trim().length === 0) {
    errors.push('Subject is required');
  } else {
        // Subject case is auto-corrected in buildCommitMessage, just check if empty
        if (!subject || subject.trim().length === 0) {
          errors.push('Subject is required');
        } else {
          // Check subject length
          if (subject.length > config.maxBodyLength) {
            warnings.push(`Subject is too long (${subject.length}/${config.maxBodyLength})`);
          }
          
          // Check no period at end (skip for breaking changes)
          if (subject.trim().endsWith('.') && !breaking) {
            warnings.push('Subject should not end with a period');
          }
        }
  }
  
  // Check breaking change
  if (breaking && !message.includes('BREAKING CHANGE')) {
    warnings.push('Breaking change indicator (!) used but "BREAKING CHANGE" footer not found');
  }
  
  // Check body length
  if (message.length > config.maxBodyLength * 10) {
    warnings.push(`Commit message is very long (${message.length} characters)`);
  }
  
  // Check header length
  if (header.length > config.maxHeaderLength) {
    warnings.push(`Header exceeds recommended length (${header.length}/${config.maxHeaderLength})`);
  }
  
  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

export function formatCommitPreview(options: CommitOptions): string {
  const typeConfig = COMMIT_TYPES[options.type];
  const emoji = typeConfig?.emoji || '';
  
  const colorMap: Record<string, (text: string) => string> = {
    cyan: Colors.secondary,
    red: Colors.error,
    blue: Colors.info,
    magenta: Colors.muted,
    yellow: Colors.warning,
    green: Colors.success,
    gray: Colors.muted,
  };
  
  const colorFn = typeConfig?.color ? (colorMap[typeConfig.color] || Colors.info) : Colors.info;
  
  let preview = `${colorFn(emoji + ' ' + options.type)}`;
  
  if (options.scope) {
    preview += Colors.muted(`(${options.scope})`);
  }
  
  if (options.breaking) {
    preview += Colors.error('!');
  }
  
  preview += `: ${options.message}`;
  
  if (options.body) {
    preview += '\n\n' + Colors.dim(options.body);
  }
  
  if (options.footer) {
    preview += '\n\n' + Colors.muted(options.footer);
  }
  
  return preview;
}

export function getCommitTypeList(): Array<{ type: string; label: string; description: string; emoji: string }> {
  return Object.values(COMMIT_TYPES).map((c) => ({
    type: c.type,
    label: c.label,
    description: c.description,
    emoji: c.emoji,
  }));
}
