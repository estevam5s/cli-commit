# 🔧 CLI Commit - Professional Conventional Commits Tool

<div align="center">

[![npm version](https://img.shields.io/npm/v/cli-commit?style=for-the-badge)](https://www.npmjs.com/package/cli-commit)
[![License](https://img.shields.io/npm/l/cli-commit?style=for-the-badge)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green?style=for-the-badge)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge)](https://www.typescriptlang.org/)

**Professional CLI tool for creating conventional commits with Husky integration**

</div>

---

## ✨ Features

- 🎨 **Beautiful Colorful Output** - Terminal UI with colors and emojis
- 📝 **Conventional Commits** - Full support for the conventional commits specification
- 🤖 **Husky Integration** - Seamlessly works with Husky Git hooks
- ✅ **Message Validation** - Validates commit messages before creation
- ⚡ **Interactive Prompts** - User-friendly command line interface
- 🔧 **Flexible Configuration** - Customizable commit types and scopes
- 📦 **Easy Installation** - Install globally and use anywhere
- 🚀 **TypeScript** - Written in TypeScript for type safety

---

## 📦 Installation

### Global Installation (Recommended)

```bash
npm install -g cli-commit
```

### Local Installation

```bash
npm install --save-dev cli-commit
```

### Using npx (No Installation)

```bash
npx cli-commit commit
```

---

## 🚀 Quick Start

### Interactive Mode

```bash
cli-commit commit
# or
cc commit
# or
cc c
```

### With Options

```bash
# Create a feature commit
cli-commit commit -t feat -m "add user authentication"

# Create a fix commit with scope
cli-commit commit -t fix -s api -m "resolve CORS issue"

# Create a breaking change
cli-commit commit -t feat -m "change API structure" --breaking

# Commit all changes
cli-commit commit -t feat -m "major update" --all
```

---

## 📋 Commit Types

| Type    | Description                           | Emoji |
|---------|---------------------------------------|-------|
| `feat`  | A new feature                         | ✨    |
| `fix`   | A bug fix                             | 🐛    |
| `docs`  | Documentation only changes            | 📝    |
| `style` | Code style changes (formatting)       | 💄    |
| `refactor` | Code refactoring                   | ♻️    |
| `perf`  | Performance improvements              | ⚡    |
| `test`  | Adding or updating tests              | 🧪    |
| `build` | Build system or dependency changes    | 📦    |
| `ci`    | CI/CD configuration changes           | 👷    |
| `chore` | Maintenance tasks                     | 🔧    |
| `revert` | Reverting changes                    | ⏪    |
| `merge` | Merging branches                      | 🔀    |
| `hotfix` | Urgent bug fix                      | 🚑    |

---

## 🔧 Commands

### `cli-commit commit` (alias: `cc c`)

Create a new conventional commit.

**Options:**

| Option | Alias | Description | Example |
|--------|-------|-------------|---------|
| `--type` | `-t` | Commit type | `-t feat` |
| `--scope` | `-s` | Scope of the change | `-s api` |
| `--message` | `-m` | Commit message | `-m "add feature"` |
| `--body` | `-b` | Commit body | `-b "details"` |
| `--footer` | `-f` | Commit footer | `-f "Closes #123"` |
| `--breaking` | `-B` | Breaking change flag | `--breaking` |
| `--issue` | `-i` | Issue reference | `-i #123` |
| `--all` | `-a` | Stage all changes | `--all` |
| `--dry-run` | `-d` | Show without committing | `--dry-run` |
| `--skip-validation` | | Skip validation | `--skip-validation` |
| `--skip-push` | | Skip push after commit | `--skip-push` |
| `--no-emoji` | | Disable emoji output | `--no-emoji` |

**Examples:**

```bash
# Basic usage
cli-commit commit

# With type and message
cli-commit commit -t fix -m "resolve login bug"

# With scope
cli-commit commit -t feat -s auth -m "add OAuth support"

# Breaking change
cli-commit commit -t api -m "change response format" --breaking

# Commit all changes
cli-commit commit -t chore -m "update dependencies" -a

# Dry run
cli-commit commit -t feat -m "new feature" --dry-run
```

### `cli-commit list` (alias: `cc ls`)

List all available commit types.

```bash
cli-commit list
# Output:
#   ✨ feat       Feature      A new feature
#   🐛 fix       Bug Fix      A bug fix
#   📝 docs      Documentation Documentation only changes
#   ...
```

### `cli-commit status` (alias: `cc st`)

Show git status and commit readiness.

```bash
cli-commit status
```

### `cli-commit validate <message>` (alias: `cc v`)

Validate a commit message.

```bash
cli-commit validate "feat(api): add new endpoint"
```

### `cli-commit info` (alias: `cc i`)

Show CLI Commit information.

```bash
cli-commit info
```

---

## 🎨 Output Examples

### Interactive Commit Creation

```
╔════════════════════════════════════════════════════════════════════╗
║                                                                    ║
║   CLI Commit - Conventional Commits Tool                          ║
║                                                                    ║
╚════════════════════════════════════════════════════════════════════╝

  Branch: main
  ✓ Husky installed (9.0.0)
  ✓ Commitlint configured

  ? Select the type of commit: (Use arrow keys)
    ✨ feat - A new feature
    🐛 fix - A bug fix
    ...

  ✓ Commit created successfully!
    Hash: a1b2c3d
  
  ? Push to remote? (y/N)
```

### Commit Preview

```
Commit Preview:
────────────────────────────────────────────────────────────
✨ feat(api): add user authentication

Add JWT-based authentication with refresh tokens
────────────────────────────────────────────────────────────

Is this a BREAKING CHANGE? (y/N)
```

---

## 🔗 Integration

### With Husky

CLI Commit works seamlessly with Husky. Just install Husky and use `cli-commit` in your commit workflow:

```bash
# Install Husky
npm install husky --save-dev
npx husky install

# Add to package.json
{
  "scripts": {
    "commit": "cli-commit commit"
  }
}
```

### With commitlint

Validate commit messages with commitlint:

```bash
npm install @commitlint/config-conventional --save-dev
```

### Git Aliases

Add to your `~/.gitconfig`:

```ini
[alias]
  cc = !cli-commit commit
  ccc = !cli-commit commit --all
```

---

## 📁 Project Structure

```
cli-commit/
├── bin/
│   ├── cli-commit.js      # Binary entry point
│   └── postinstall.js     # Post-install script
├── src/
│   ├── index.ts          # Main CLI entry
│   ├── commands/
│   │   └── commit.ts     # Commit command
│   ├── config/
│   │   └── commit-config.ts  # Commit types & prompts
│   ├── types/
│   │   └── index.ts      # TypeScript types
│   └── utils/
│       ├── colors.ts     # Color utilities
│       ├── commit-builder.ts  # Message builder
│       └── git.ts        # Git utilities
├── test/                  # Test files
├── docs/                  # Documentation
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🧪 Testing

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run in watch mode
npm run test -- --watch
```

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feat/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feat/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

## 👥 Author

**LTD - Laboratório de Transformação Digital**
- Website: [ltdestacio.com.br](https://ltdestacio.com.br)
- Email: ltd@estacio.edu.br

---

## 🙏 Acknowledgments

- [Conventional Commits](https://www.conventionalcommits.org/)
- [Husky](https://typicode.github.io/husky/)
- [Commitlint](https://commitlint.js.org/)
- [Chalk](https://github.com/chalk/chalk)
- [Enquirer](https://github.com/enquirer/enquirer)

---

<div align="center">

**Made with ❤️ by LTD - Laboratório de Transformação Digital**

**Estácio - Campus Florianópolis**

</div>
