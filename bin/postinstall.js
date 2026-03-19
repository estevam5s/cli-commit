#!/usr/bin/env node

/**
 * Post-install script to ensure bin is executable
 * @package cli-commit
 */

import { chmod } from 'fs/promises';
import { join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

async function main() {
  try {
    const binPath = join(__dirname, '..', 'bin', 'cli-commit.js');
    await chmod(binPath, 0o755);
    console.log('✓ cli-commit bin is now executable');
  } catch (error) {
    // Silently fail - not critical
  }
}

main();
