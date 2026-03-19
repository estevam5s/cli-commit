/**
 * Type definitions for CLI Commit
 * @package cli-commit
 */

export type CommitType = 
  | 'feat'
  | 'fix'
  | 'docs'
  | 'style'
  | 'refactor'
  | 'perf'
  | 'test'
  | 'build'
  | 'ci'
  | 'chore'
  | 'revert'
  | 'merge'
  | 'hotfix';

export interface CommitTypeConfig {
  type: CommitType;
  label: string;
  description: string;
  emoji: string;
  color: string;
}

export interface CommitOptions {
  type: CommitType;
  scope?: string;
  message: string;
  body?: string;
  footer?: string;
  breaking?: boolean;
  issue?: string;
}

export interface CommitResult {
  success: boolean;
  commitMessage: string;
  hash?: string;
  error?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface GitConfig {
  hasGit: boolean;
  hasHusky: boolean;
  hasCommitLint: boolean;
  huskyVersion?: string;
  commitLintConfig?: string;
  branch?: string;
  stagedFiles?: string[];
  isGitRepo: boolean;
}

export interface CLIOptions {
  type?: CommitType;
  scope?: string;
  message?: string;
  body?: string;
  footer?: string;
  breaking?: boolean;
  issue?: string;
  dryRun?: boolean;
  skipValidation?: boolean;
  skipPush?: boolean;
  all?: boolean;
  verbose?: boolean;
  noEmoji?: boolean;
  conventional?: boolean;
}

export interface CommitlintConfig {
  types: CommitTypeConfig[];
  scopes?: string[];
  allowCustomScopes: boolean;
  allowEmptyScopes: boolean;
  customScopes?: string[];
  subjectCase: 'lower-case' | 'upper-case' | 'camel-case' | 'kebab-case' | 'sentence-case' | 'start-case' | 'pascal-case' | 'none';
  sentenceCase: boolean;
  maxHeaderLength: number;
  maxBodyLength: number;
}

export interface SpinnerOptions {
  text: string;
  color?: string;
  spinner?: string;
}
