/**
 * Main commit command implementation
 * @package cli-commit
 */

import Enquirer from 'enquirer';
import { COMMIT_TYPES, DEFAULT_COMMITLINT_CONFIG } from '../config/commit-config.js';
import { buildCommitMessage, validateCommitMessage, formatCommitPreview } from '../utils/commit-builder.js';
import { 
  getGitConfig, 
  stageAll, 
  commit, 
  push, 
  getCurrentBranch,
  hasRemote,
  getStatus,
} from '../utils/git.js';
import { 
  Colors, 
  formatSuccess, 
  formatError, 
  formatWarning, 
  formatInfo,
  printHeader,
  printTable,
} from '../utils/colors.js';
import type { CommitOptions, CLIOptions, CommitType } from '../types/index.js';

const { prompt } = Enquirer;

export class CommitCommand {
  private options: Partial<CLIOptions> = {};
  private config = DEFAULT_COMMITLINT_CONFIG;

  constructor(options: Partial<CLIOptions> = {}) {
    this.options = options;
  }

  async run(): Promise<void> {
    try {
      printHeader('CLI Commit - Conventional Commits Tool');
      
      // Check git environment
      const gitConfig = await getGitConfig();
      
      if (!gitConfig.hasGit) {
        console.error(formatError('Git is not installed'));
        process.exit(1);
      }
      
      if (!gitConfig.isGitRepo) {
        console.error(formatError('Not in a Git repository'));
        process.exit(1);
      }
      
      // Show git status
      await this.showGitStatus(gitConfig);
      
      // Check if there are changes to commit
      const status = await getStatus();
      if (status === 'No changes' && !this.options.all) {
        console.log(formatWarning('No changes to commit'));
        return;
      }
      
      // Show Husky/Commitlint info if available
      await this.showHookInfo(gitConfig);
      
      // Gather commit information
      const commitOptions = await this.gatherCommitInfo();
      
      // Build and validate commit message
      const commitMessage = buildCommitMessage(commitOptions, this.config);
      const validation = validateCommitMessage(commitMessage, this.config);
      
      // Show preview
      console.log('\n' + Colors.bright('Commit Preview:'));
      console.log(Colors.primary('─'.repeat(60)));
      console.log(formatCommitPreview(commitOptions));
      console.log(Colors.primary('─'.repeat(60)));
      
      // Handle validation results
      if (!validation.valid) {
        console.error('\n' + formatError('Commit validation failed:'));
        validation.errors.forEach(e => console.error(Colors.error(`  • ${e}`)));
        process.exit(1);
      }
      
      if (validation.warnings.length > 0) {
        console.warn('\n' + formatWarning('Warnings:'));
        validation.warnings.forEach(w => console.warn(Colors.warning(`  • ${w}`)));
      }
      
      // Stage files if requested
      if (this.options.all) {
        console.log(formatInfo('Staging all changes...'));
        await stageAll();
      }
      
      // Dry run mode
      if (this.options.dryRun) {
        console.log('\n' + formatSuccess('Dry run - commit not created'));
        console.log(Colors.muted('Commit message:'));
        console.log(Colors.dim(commitMessage));
        return;
      }
      
      // Execute commit
      console.log(formatInfo('Creating commit...'));
      const result = await commit(commitMessage, true); // Skip Husky hooks - we already validated
      
      if (!result.success) {
        console.error('\n' + formatError('Commit failed:'));
        console.error(Colors.error(result.error || 'Unknown error'));
        process.exit(1);
      }
      
      // Show success
      console.log('\n' + formatSuccess('Commit created successfully!'));
      if (result.hash) {
        console.log(`  ${Colors.muted('Hash:')} ${Colors.info(result.hash)}`);
      }
      
      // Push if requested or if branch has no upstream
      if (!this.options.skipPush && await hasRemote()) {
        const pushNow = await prompt({
          type: 'confirm',
          name: 'pushNow',
          message: 'Push to remote?',
          initial: false,
        }).catch(() => ({ pushNow: false }));
        
        if ((pushNow as { pushNow: boolean }).pushNow) {
          console.log(formatInfo('Pushing to remote...'));
          const branch = await getCurrentBranch();
          const pushResult = await push();
          
          if (pushResult.success) {
            console.log(formatSuccess(`Pushed to ${Colors.info(branch)}`));
          } else {
            console.error(formatError('Push failed:'));
            console.error(Colors.error(pushResult.error || 'Unknown error'));
          }
        }
      }
      
      console.log('\n' + Colors.primary('✨ Happy coding!'));
      
    } catch (error) {
      console.error('\n' + formatError('An error occurred:'));
      console.error(Colors.error(error instanceof Error ? error.message : String(error)));
      process.exit(1);
    }
  }

  private async showGitStatus(gitConfig: Awaited<ReturnType<typeof getGitConfig>>): Promise<void> {
    const rows = [
      { key: 'Branch:', value: Colors.info(gitConfig.branch || 'unknown') },
    ];
    
    if (gitConfig.stagedFiles && gitConfig.stagedFiles.length > 0) {
      rows.push({ key: 'Staged:', value: Colors.success(`${gitConfig.stagedFiles.length} file(s)`) });
    }
    
    printTable(rows);
  }

  private async showHookInfo(gitConfig: Awaited<ReturnType<typeof getGitConfig>>): Promise<void> {
    if (gitConfig.hasHusky) {
      console.log(formatSuccess(`Husky ${gitConfig.huskyVersion || ''} detected`));
    }
    
    if (gitConfig.hasCommitLint) {
      console.log(formatSuccess(`Commitlint config: ${gitConfig.commitLintConfig}`));
    }
  }

  private async gatherCommitInfo(): Promise<CommitOptions> {
    // Use options if provided, otherwise prompt
    const type = this.options.type || await this.selectCommitType();
    const scope = this.options.scope !== undefined ? this.options.scope : await this.inputScope();
    const message = this.options.message || await this.inputMessage();
    const breaking = this.options.breaking || false;
    
    const commitOptions: CommitOptions = {
      type,
      scope: scope || undefined,
      message,
      breaking,
    };
    
    // Optional fields
    if (this.options.body || (!this.options.message && await this.askForBody())) {
      commitOptions.body = this.options.body || await this.inputBody();
    }
    
    if (this.options.footer || (!this.options.message && await this.askForFooter())) {
      commitOptions.footer = this.options.footer || await this.inputFooter();
    }
    
    // Check for breaking change
    if (!this.options.breaking && !this.options.message) {
      commitOptions.breaking = await this.confirmBreaking();
    }
    
    // Issue reference
    if (this.options.issue || (!this.options.message && await this.askForIssue())) {
      commitOptions.issue = this.options.issue;
      commitOptions.footer = commitOptions.footer 
        ? `${commitOptions.footer}\n${this.options.issue || ''}`
        : this.options.issue;
    }
    
    return commitOptions;
  }

  private async selectCommitType(): Promise<CommitType> {
    const choices = Object.values(COMMIT_TYPES).map((c) => ({
      name: c.type,
      message: `${c.emoji} ${c.type.padEnd(12)} ${c.description}`,
    }));
    
    const response = await prompt({
      type: 'select',
      name: 'type',
      message: 'Select the type of commit:',
      choices,
    }) as { type: string };
    
    return response.type as CommitType;
  }

  private async inputScope(): Promise<string> {
    const response = await prompt({
      type: 'Input',
      name: 'scope',
      message: 'Enter scope (optional, press Enter to skip):',
    }) as { scope: string };
    
    return response.scope.trim();
  }

  private async inputMessage(): Promise<string> {
    const response = await prompt({
      type: 'input',
      name: 'message',
      message: 'Enter commit message:',
      validate: (value: string) => {
        if (!value.trim()) return 'Commit message is required';
        if (value.trim().length < 3) return 'Must be at least 3 characters';
        return true;
      },
    }) as { message: string };
    
    return response.message.trim();
  }

  private async inputBody(): Promise<string> {
    const response = await prompt({
      type: 'input',
      name: 'body',
      message: 'Enter additional details (optional):',
    }) as { body: string };
    
    return response.body.trim();
  }

  private async inputFooter(): Promise<string> {
    const response = await prompt({
      type: 'input',
      name: 'footer',
      message: 'Enter footer (optional, e.g., Closes #123):',
    }) as { footer: string };
    
    return response.footer.trim();
  }

  private async confirmBreaking(): Promise<boolean> {
    const response = await prompt({
      type: 'confirm',
      name: 'breaking',
      message: 'Is this a BREAKING CHANGE?',
      initial: false,
    }) as { breaking: boolean };
    
    return response.breaking;
  }

  private async askForBody(): Promise<boolean> {
    const response = await prompt({
      type: 'confirm',
      name: 'addBody',
      message: 'Add body text?',
      initial: false,
    }) as { addBody: boolean };
    
    return response.addBody;
  }

  private async askForFooter(): Promise<boolean> {
    const response = await prompt({
      type: 'confirm',
      name: 'addFooter',
      message: 'Add footer (e.g., issue reference)?',
      initial: false,
    }) as { addFooter: boolean };
    
    return response.addFooter;
  }

  private async askForIssue(): Promise<boolean> {
    const response = await prompt({
      type: 'confirm',
      name: 'addIssue',
      message: 'Add issue reference?',
      initial: false,
    }) as { addIssue: boolean };
    
    return response.addIssue;
  }
}

export async function executeCommit(options: CLIOptions): Promise<void> {
  const command = new CommitCommand(options);
  await command.run();
}
