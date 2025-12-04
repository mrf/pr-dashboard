# Contributing to PR Dashboard

Thank you for your interest in contributing to PR Dashboard!

## Getting Started

1. Fork the repository
2. Clone your fork locally
3. Install dependencies: `npm install`
4. Make your changes
5. Test locally: `npm start`
6. Submit a pull request

## Development Setup

### Prerequisites

- Node.js 18+
- GitHub CLI (`gh`) installed and authenticated

### Running Locally

```bash
npm start
```

The server runs at http://localhost:3000 by default.

## Project Structure

```
pr-dashboard/
├── server.js        # Node HTTP server, spawns gh commands
├── config.yaml      # List of repos to track
├── public/
│   └── index.html   # Dashboard UI (vanilla HTML/JS)
└── package.json
```

## Guidelines

### Code Style

- Keep it simple - this project intentionally uses vanilla HTML/JS with no build step
- Maintain the single-file approach for the frontend (`public/index.html`)
- Use modern JavaScript (ES6+) but ensure Node.js 18 compatibility

### Pull Requests

- Keep PRs focused on a single change
- Update the README if adding new features
- Test your changes with multiple repos in `config.yaml`

### Commit Messages

- Use clear, descriptive commit messages
- Start with a verb (Add, Fix, Update, Remove, etc.)

## Reporting Issues

When reporting issues, please include:

- Node.js version (`node --version`)
- gh CLI version (`gh --version`)
- Operating system
- Steps to reproduce the issue
- Expected vs actual behavior

## Feature Requests

Feature requests are welcome! Please open an issue describing:

- The problem you're trying to solve
- Your proposed solution
- Any alternatives you've considered

## Questions?

Open an issue with the "question" label.
