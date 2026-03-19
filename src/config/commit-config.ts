/**
 * Commit types configuration following Conventional Commits spec
 * @package cli-commit
 */

import type { CommitTypeConfig, CommitlintConfig } from '../types/index.js';

export const COMMIT_TYPES: Record<string, CommitTypeConfig> = {
  feat: {
    type: 'feat',
    label: 'Feature',
    description: 'A new feature',
    emoji: '✨',
    color: 'cyan',
  },
  fix: {
    type: 'fix',
    label: 'Bug Fix',
    description: 'A bug fix',
    emoji: '🐛',
    color: 'red',
  },
  docs: {
    type: 'docs',
    label: 'Documentation',
    description: 'Documentation only changes',
    emoji: '📝',
    color: 'blue',
  },
  style: {
    type: 'style',
    label: 'Style',
    description: 'Code style changes (formatting, semicolons, etc)',
    emoji: '💄',
    color: 'magenta',
  },
  refactor: {
    type: 'refactor',
    label: 'Refactor',
    description: 'Code refactoring without changing functionality',
    emoji: '♻️',
    color: 'yellow',
  },
  perf: {
    type: 'perf',
    label: 'Performance',
    description: 'Performance improvements',
    emoji: '⚡',
    color: 'green',
  },
  test: {
    type: 'test',
    label: 'Tests',
    description: 'Adding or updating tests',
    emoji: '🧪',
    color: 'green',
  },
  build: {
    type: 'build',
    label: 'Build',
    description: 'Build system or dependency changes',
    emoji: '📦',
    color: 'yellow',
  },
  ci: {
    type: 'ci',
    label: 'CI/CD',
    description: 'CI/CD configuration changes',
    emoji: '👷',
    color: 'cyan',
  },
  chore: {
    type: 'chore',
    label: 'Chore',
    description: 'Maintenance tasks',
    emoji: '🔧',
    color: 'gray',
  },
  revert: {
    type: 'revert',
    label: 'Revert',
    description: 'Reverting changes',
    emoji: '⏪',
    color: 'red',
  },
  merge: {
    type: 'merge',
    label: 'Merge',
    description: 'Merging branches',
    emoji: '🔀',
    color: 'magenta',
  },
  hotfix: {
    type: 'hotfix',
    label: 'Hotfix',
    description: 'Urgent bug fix',
    emoji: '🚑',
    color: 'red',
  },
};

export const DEFAULT_COMMITLINT_CONFIG: CommitlintConfig = {
  types: Object.values(COMMIT_TYPES),
  scopes: [],
  allowCustomScopes: true,
  allowEmptyScopes: false,
  customScopes: [],
  subjectCase: 'lower-case',
  sentenceCase: true,
  maxHeaderLength: 72,
  maxBodyLength: 100,
};

export const COMMIT_PROMPTS = {
  selectType: {
    name: 'type',
    message: "Select the type of commit:",
    type: 'select',
    choices: Object.values(COMMIT_TYPES).map((c) => ({
      name: c.type,
      message: `${c.emoji} ${c.label} - ${c.description}`,
      hint: c.type,
    })),
  },
  inputScope: {
    name: 'scope',
    message: 'Enter the scope (optional):',
    type: 'input',
    placeholder: 'e.g., api, ui, auth (press Enter to skip)',
  },
  inputMessage: {
    name: 'message',
    message: 'Enter the commit message:',
    type: 'input',
    validate: (value: string) => {
      if (!value || value.trim().length === 0) {
        return 'Commit message is required';
      }
      if (value.trim().length < 3) {
        return 'Commit message must be at least 3 characters';
      }
      return true;
    },
  },
  inputBody: {
    name: 'body',
    message: 'Enter additional details (optional, press Enter to skip):',
    type: 'input',
    multiline: true,
  },
  inputFooter: {
    name: 'footer',
    message: 'Enter footer information (optional, press Enter to skip):',
    type: 'input',
    hint: 'e.g., Closes #123, Refs #456',
  },
  confirmBreaking: {
    name: 'breaking',
    message: 'Is this a BREAKING CHANGE?',
    type: 'confirm',
    initial: false,
  },
  inputIssue: {
    name: 'issue',
    message: 'Enter issue reference (optional):',
    type: 'input',
    placeholder: 'e.g., #123, PROJ-456',
  },
  confirmStage: {
    name: 'stage',
    message: 'Stage all changes and commit?',
    type: 'confirm',
    initial: true,
  },
  confirmPush: {
    name: 'push',
    message: 'Push to remote?',
    type: 'confirm',
    initial: false,
  },
};
