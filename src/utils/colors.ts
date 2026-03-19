/**
 * Color utilities for CLI output using Chalk
 * @package cli-commit
 */

import chalk from 'chalk';

export const Colors = {
  // Primary colors
  primary: chalk.hex('#d4b383'), // Gold accent
  secondary: chalk.cyan,
  success: chalk.green,
  error: chalk.red,
  warning: chalk.yellow,
  info: chalk.blue,
  
  // Commit type colors
  feat: chalk.cyan.bold,
  fix: chalk.red.bold,
  docs: chalk.blue,
  style: chalk.magenta,
  refactor: chalk.yellow,
  perf: chalk.green.bold,
  test: chalk.green,
  build: chalk.yellow,
  ci: chalk.cyan,
  chore: chalk.gray,
  revert: chalk.red,
  merge: chalk.magenta,
  hotfix: chalk.red.bold,
  
  // Status colors
  bright: chalk.bold,
  dim: chalk.dim,
  underline: chalk.underline,
  inverse: chalk.inverse,
  
  // Utility
  reset: chalk.reset,
  muted: chalk.gray,
};

export const formatCommitType = (type: string): string => {
  const colorMap: Record<string, (text: string) => string> = {
    cyan: chalk.cyan,
    red: chalk.red,
    blue: chalk.blue,
    magenta: chalk.magenta,
    yellow: chalk.yellow,
    green: chalk.green,
    gray: chalk.gray,
  };
  const colorFn = colorMap[type] || chalk.blue;
  return colorFn(type);
};

export const formatEmoji = (emoji: string): string => {
  return `${emoji} `;
};

export const formatBranch = (branch: string): string => {
  return Colors.info(`(${branch})`);
};

export const formatHash = (hash: string): string => {
  return Colors.muted(hash);
};

export const formatSuccess = (message: string): string => {
  return Colors.success(`✓ ${message}`);
};

export const formatError = (message: string): string => {
  return Colors.error(`✗ ${message}`);
};

export const formatWarning = (message: string): string => {
  return Colors.warning(`⚠ ${message}`);
};

export const formatInfo = (message: string): string => {
  return Colors.info(`ℹ ${message}`);
};

export const printHeader = (title: string): void => {
  const width = 60;
  const padding = Math.max(0, Math.floor((width - title.length - 4) / 2));
  
  console.log('\n' + Colors.primary('╔' + '═'.repeat(width - 2) + '╗'));
  console.log(Colors.primary('║') + ' '.repeat(padding) + Colors.bright(title) + ' '.repeat(width - padding - title.length - 5) + Colors.primary('║'));
  console.log(Colors.primary('╚' + '═'.repeat(width - 2) + '╝') + '\n');
};

export const printBox = (title: string, content: string): void => {
  const lines = content.split('\n');
  const maxLength = Math.max(title.length, ...lines.map(l => l.length)) + 4;
  
  console.log(Colors.primary('┌' + '─'.repeat(maxLength) + '┐'));
  console.log(Colors.primary('│') + ' '.repeat(Math.floor((maxLength - title.length) / 2)) + Colors.bright(title) + ' '.repeat(maxLength - title.length - Math.floor((maxLength - title.length) / 2) - 1) + Colors.primary('│'));
  console.log(Colors.primary('├' + '─'.repeat(maxLength) + '┤'));
  
  for (const line of lines) {
    console.log(Colors.primary('│') + ' ' + line.padEnd(maxLength - 2) + ' ' + Colors.primary('│'));
  }
  
  console.log(Colors.primary('└' + '─'.repeat(maxLength) + '┘'));
};

export const printTable = (rows: Array<{ key: string; value: string }>): void => {
  const maxKeyLength = Math.max(...rows.map(r => r.key.length));
  
  for (const row of rows) {
    const key = Colors.muted(row.key.padEnd(maxKeyLength + 2));
    const value = row.value;
    console.log(`  ${key} ${value}`);
  }
};

export const clearLine = (): void => {
  process.stdout.write('\r' + '\x1B[2K');
};

export const cursorHide = (): void => {
  process.stdout.write('\x1B[?25l');
};

export const cursorShow = (): void => {
  process.stdout.write('\x1B[?25h');
};
