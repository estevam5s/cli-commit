/**
 * Git utilities for CLI Commit
 * @package cli-commit
 */

import { execa } from 'execa';
import which from 'which';
import type { GitConfig, CommitResult } from '../types/index.js';

export class GitError extends Error {
  constructor(message: string, public readonly code?: string) {
    super(message);
    this.name = 'GitError';
  }
}

export async function isGitInstalled(): Promise<boolean> {
  try {
    await which('git');
    return true;
  } catch {
    return false;
  }
}

export async function isInGitRepo(): Promise<boolean> {
  try {
    await execa('git', ['rev-parse', '--is-inside-work-tree'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

export async function getGitConfig(): Promise<GitConfig> {
  const hasGit = await isGitInstalled();
  const isGitRepo = await isInGitRepo();
  
  if (!hasGit) {
    return { hasGit: false, hasHusky: false, hasCommitLint: false, isGitRepo: false };
  }
  
  if (!isGitRepo) {
    return { hasGit: true, hasHusky: false, hasCommitLint: false, isGitRepo: false };
  }
  
  const [branch, stagedFiles, hasHusky, huskyVersion, hasCommitLint, commitLintConfig] = await Promise.all([
    getCurrentBranch(),
    getStagedFiles(),
    checkHusky(),
    getHuskyVersion(),
    checkCommitLint(),
    getCommitLintConfig(),
  ]);
  
  return {
    hasGit: true,
    hasHusky,
    hasCommitLint,
    huskyVersion,
    commitLintConfig,
    branch,
    stagedFiles,
    isGitRepo: true,
  };
}

export async function getCurrentBranch(): Promise<string> {
  try {
    const { stdout } = await execa('git', ['branch', '--show-current']);
    return stdout || 'HEAD';
  } catch {
    try {
      const { stdout } = await execa('git', ['rev-parse', '--abbrev-ref', 'HEAD']);
      return stdout || 'HEAD';
    } catch {
      return 'unknown';
    }
  }
}

export async function getStagedFiles(): Promise<string[]> {
  try {
    const { stdout } = await execa('git', ['diff', '--cached', '--name-only']);
    return stdout ? stdout.split('\n').filter(Boolean) : [];
  } catch {
    return [];
  }
}

export async function getAllChanges(): Promise<string[]> {
  try {
    const { stdout } = await execa('git', ['status', '--porcelain', '-uall']);
    return stdout ? stdout.split('\n').filter(Boolean) : [];
  } catch {
    return [];
  }
}

export async function checkHusky(): Promise<boolean> {
  try {
    await which('husky');
    const { stdout: hooksPath } = await execa('git', ['config', 'core.hooksPath']);
    return hooksPath.includes('husky') || (await fileExists('.husky'));
  } catch {
    return false;
  }
}

export async function getHuskyVersion(): Promise<string | undefined> {
  try {
    const { stdout } = await execa('npx', ['husky', '--version']);
    return stdout.trim();
  } catch {
    return undefined;
  }
}

export async function checkCommitLint(): Promise<boolean> {
  try {
    return await fileExists('commitlint.config.js') || 
           await fileExists('commitlint.config.cjs') ||
           await fileExists('commitlint.config.ts') ||
           await fileExists('.commitlintrc') ||
           await fileExists('.commitlintrc.json') ||
           await fileExists('.commitlintrc.js');
  } catch {
    return false;
  }
}

export async function getCommitLintConfig(): Promise<string | undefined> {
  const configFiles = [
    'commitlint.config.js',
    'commitlint.config.cjs',
    'commitlint.config.ts',
    '.commitlintrc',
    '.commitlintrc.json',
    '.commitlintrc.js',
  ];
  
  for (const file of configFiles) {
    if (await fileExists(file)) {
      return file;
    }
  }
  
  return undefined;
}

export async function fileExists(path: string): Promise<boolean> {
  try {
    await execa('test', ['-f', path]);
    return true;
  } catch {
    return false;
  }
}

export async function dirExists(path: string): Promise<boolean> {
  try {
    await execa('test', ['-d', path]);
    return true;
  } catch {
    return false;
  }
}

export async function stageAll(): Promise<boolean> {
  try {
    await execa('git', ['add', '-A']);
    return true;
  } catch (error) {
    throw new GitError('Failed to stage files');
  }
}

export async function stageFiles(files: string[]): Promise<boolean> {
  if (files.length === 0) return true;
  
  try {
    await execa('git', ['add', ...files]);
    return true;
  } catch {
    throw new GitError('Failed to stage files');
  }
}

export async function commit(message: string, skipHooks: boolean = false): Promise<CommitResult> {
  try {
    if (skipHooks) {
      // Temporarily disable hooks
      await execa('git', ['config', 'core.hooksPath', '']);
    }
    
    await execa('git', ['commit', '-m', message]);
    const hash = await getLastCommitHash();
    
    // Restore hooks if we disabled them
    if (skipHooks) {
      const huskyPath = await getHuskyPath();
      if (huskyPath) {
        await execa('git', ['config', 'core.hooksPath', huskyPath]);
      }
    }
    
    return {
      success: true,
      commitMessage: message,
      hash,
    };
  } catch (error) {
    // Restore hooks on error
    if (skipHooks) {
      const huskyPath = await getHuskyPath();
      if (huskyPath) {
        try {
          await execa('git', ['config', 'core.hooksPath', huskyPath]);
        } catch {
          // Ignore
        }
      }
    }
    
    const err = error as Error & { stderr?: string };
    return {
      success: false,
      commitMessage: message,
      error: err.stderr || err.message,
    };
  }
}

async function getHuskyPath(): Promise<string | null> {
  try {
    const { stdout } = await execa('git', ['config', 'core.hooksPath']);
    return stdout.trim() || null;
  } catch {
    return null;
  }
}

export async function getLastCommitHash(): Promise<string | undefined> {
  try {
    const { stdout } = await execa('git', ['rev-parse', 'HEAD']);
    return stdout.substring(0, 7);
  } catch {
    return undefined;
  }
}

export async function getLastCommitMessage(): Promise<string | undefined> {
  try {
    const { stdout } = await execa('git', ['log', '-1', '--format=%B']);
    return stdout.trim();
  } catch {
    return undefined;
  }
}

export async function push(skipHooks: boolean = true): Promise<CommitResult> {
  try {
    if (skipHooks) {
      const huskyPath = await getHuskyPathForPush();
      await execa('git', ['config', 'core.hooksPath', '']);
      await execa('git', ['push']);
      if (huskyPath) {
        await execa('git', ['config', 'core.hooksPath', huskyPath]);
      }
    } else {
      await execa('git', ['push']);
    }
    return {
      success: true,
      commitMessage: 'push',
    };
  } catch (error) {
    // Restore hooks on error
    if (skipHooks) {
      const huskyPath = await getHuskyPathForPush();
      if (huskyPath) {
        try {
          await execa('git', ['config', 'core.hooksPath', huskyPath]);
        } catch {
          // Ignore
        }
      }
    }
    const err = error as Error & { stderr?: string };
    return {
      success: false,
      commitMessage: 'push',
      error: err.stderr || err.message,
    };
  }
}

async function getHuskyPathForPush(): Promise<string | null> {
  try {
    const { stdout } = await execa('git', ['config', 'core.hooksPath']);
    return stdout.trim() || null;
  } catch {
    return null;
  }
}

export async function pushWithUpstream(branch: string): Promise<CommitResult> {
  try {
    await execa('git', ['push', '--no-verify', '-u', 'origin', branch]);
    return {
      success: true,
      commitMessage: `push -u origin ${branch}`,
    };
  } catch (error) {
    const err = error as Error & { stderr?: string };
    return {
      success: false,
      commitMessage: `push -u origin ${branch}`,
      error: err.stderr || err.message,
    };
  }
}

export async function getRemoteUrl(): Promise<string | undefined> {
  try {
    const { stdout } = await execa('git', ['remote', 'get-url', 'origin']);
    return stdout.trim();
  } catch {
    return undefined;
  }
}

export async function getStatus(): Promise<string> {
  try {
    const { stdout } = await execa('git', ['status', '--short']);
    return stdout || 'No changes';
  } catch {
    return 'Unable to get status';
  }
}

export async function hasRemote(): Promise<boolean> {
  try {
    await execa('git', ['remote']);
    return true;
  } catch {
    return false;
  }
}
