/**
 * CLI Commit - Main entry point
 * @package cli-commit
 */

import { Command } from 'commander';
import { executeCommit } from './commands/commit.js';
import { getCommitTypeList, validateCommitMessage } from './utils/commit-builder.js';
import { getGitConfig } from './utils/git.js';
import { Colors, printHeader } from './utils/colors.js';
import packageJson from '../package.json' with { type: 'json' };

const program = new Command();

program
  .name('cli-commit')
  .alias('cc')
  .description('Professional CLI tool for conventional commits with Husky integration')
  .version(packageJson.version)
  .configureOutput({
    writeOut: (str) => process.stdout.write(str),
    writeErr: (str) => process.stderr.write(str),
  });

// Commit command
program
  .command('commit')
  .alias('c')
  .description('Create a conventional commit')
  .option('-t, --type <type>', 'Commit type (feat, fix, docs, etc.)')
  .option('-s, --scope <scope>', 'Scope of the change')
  .option('-m, --message <message>', 'Commit message')
  .option('-b, --body <body>', 'Commit body')
  .option('-f, --footer <footer>', 'Commit footer')
  .option('-B, --breaking', 'This is a breaking change')
  .option('-i, --issue <issue>', 'Issue reference')
  .option('-a, --all', 'Stage all changes before committing')
  .option('-d, --dry-run', 'Show commit without creating it')
  .option('--skip-validation', 'Skip commit message validation')
  .option('--skip-push', 'Skip push after commit')
  .option('--no-emoji', 'Disable emoji in output')
  .action(async (options) => {
    await executeCommit({
      type: options.type as any,
      scope: options.scope,
      message: options.message,
      body: options.body,
      footer: options.footer,
      breaking: options.breaking,
      issue: options.issue,
      all: options.all,
      dryRun: options.dryRun,
      skipValidation: options.skipValidation,
      skipPush: options.skipPush,
      noEmoji: options.noEmoji,
    });
  });

// List command - show available commit types
program
  .command('list')
  .alias('ls')
  .description('List all available commit types')
  .action(() => {
    printHeader('Available Commit Types');
    
    const types = getCommitTypeList();
    const maxTypeLength = Math.max(...types.map(t => t.type.length));
    const maxLabelLength = Math.max(...types.map(t => t.label.length));
    
    console.log('');
    for (const t of types) {
      const typeCol = t.type.padEnd(maxTypeLength);
      const labelCol = Colors.bright(t.label.padEnd(maxLabelLength));
      const emojiCol = Colors.primary(t.emoji);
      
      console.log(`  ${emojiCol} ${Colors.info(typeCol)}  ${labelCol}  ${Colors.dim(t.description)}`);
    }
    console.log('');
  });

// Status command - show git status with commit info
program
  .command('status')
  .alias('st')
  .description('Show git status and commit readiness')
  .action(async () => {
    printHeader('Git Status');
    
    const gitConfig = await getGitConfig();
    
    if (!gitConfig.hasGit) {
      console.error(Colors.error('Git is not installed'));
      process.exit(1);
    }
    
    if (!gitConfig.isGitRepo) {
      console.error(Colors.error('Not in a Git repository'));
      process.exit(1);
    }
    
    console.log(`\n  ${Colors.muted('Branch:')} ${Colors.info(gitConfig.branch || 'unknown')}`);
    
    if (gitConfig.hasHusky) {
      console.log(`  ${Colors.success('✓')} ${Colors.muted('Husky installed')}${gitConfig.huskyVersion ? ` (${gitConfig.huskyVersion})` : ''}`);
    } else {
      console.log(`  ${Colors.warning('○')} ${Colors.muted('Husky not installed')}`);
    }
    
    if (gitConfig.hasCommitLint) {
      console.log(`  ${Colors.success('✓')} ${Colors.muted('Commitlint configured')}`);
    } else {
      console.log(`  ${Colors.warning('○')} ${Colors.muted('Commitlint not configured')}`);
    }
    
    if (gitConfig.stagedFiles && gitConfig.stagedFiles.length > 0) {
      console.log(`\n  ${Colors.success('✓')} ${gitConfig.stagedFiles.length} file(s) staged`);
    }
    
    console.log('\n');
  });

// Validate command
program
  .command('validate <message>')
  .alias('v')
  .description('Validate a commit message')
  .action(async (message: string) => {
    const result = validateCommitMessage(message);
    
    if (result.valid) {
      console.log(Colors.success('\n✓ Commit message is valid!\n'));
      if (result.warnings.length > 0) {
        console.log(Colors.warning('Warnings:'));
        result.warnings.forEach(w => console.log(`  • ${w}`));
        console.log('');
      }
    } else {
      console.error(Colors.error('\n✗ Commit message is invalid:\n'));
      result.errors.forEach(e => console.error(`  • ${e}`));
      console.log('');
      process.exit(1);
    }
  });

// Info command
program
  .command('info')
  .alias('i')
  .description('Show CLI Commit information')
  .action(() => {
    printHeader('CLI Commit');
    
    console.log(`
  ${Colors.muted('Version:')}    ${Colors.info(packageJson.version)}
  ${Colors.muted('Author:')}     ${packageJson.author.name}
  ${Colors.muted('License:')}    ${packageJson.license}
  
  ${Colors.bright('Description:')}
  ${Colors.dim('  ' + packageJson.description)}
  
  ${Colors.bright('Features:')}
  ${Colors.dim('  • Interactive commit creation with prompts')}
  ${Colors.dim('  • Conventional Commits specification support')}
  ${Colors.dim('  • Husky integration for Git hooks')}
  ${Colors.dim('  • Commit message validation')}
  ${Colors.dim('  • Colorful terminal output')}
  
  ${Colors.bright('Usage:')}
  ${Colors.dim('  cli-commit commit     Create a new commit')}
  ${Colors.dim('  cli-commit list       Show commit types')}
  ${Colors.dim('  cli-commit status     Show git status')}
  ${Colors.dim('  cli-commit validate   Validate a message')}
  ${Colors.dim('  cc --help             Show all options')}
  
  ${Colors.bright('Examples:')}
  ${Colors.muted('  cli-commit c -t feat -m "add new feature"')}
  ${Colors.muted('  cli-commit commit --type fix --message "fix bug"')}
  ${Colors.muted('  cli-commit c -t feat -s api -m "add endpoint" --all')}
  
  ${Colors.muted('npm:')} ${Colors.info(packageJson.repository.url)}
  `);
  });

// Default action - show help
program.action(() => {
  program.help();
});

program.parse(process.argv);
