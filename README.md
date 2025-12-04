# PR Dashboard

A local web dashboard that aggregates pull request status across multiple GitHub repositories using the `gh` CLI as the backend.

## Why This Approach

- **No auth complexity** - Uses your existing `gh` CLI authentication
- **No API rate limits** - Leverages your authenticated `gh` session
- **Simple deployment** - Just `npm start`, no tokens to configure
- **Privacy focused** - Runs entirely locally, no data sent to third parties

## Features

- **Column-per-repo layout** - See all your repos at a glance with horizontal scrolling
- **Smart review separation** - Distinguishes between PRs assigned directly to you vs. via team membership
- **Keyword filtering** - Filter PRs by title, author, branch name, or PR number
- **Saved filters** - Save frequently used filters for quick access
- **Branch visibility** - See branch names to quickly identify what code paths are affected

## Prerequisites

- [Node.js](https://nodejs.org/) 18.0.0 or higher
- [GitHub CLI](https://cli.github.com/) (`gh`) installed and authenticated

```bash
# Verify gh is installed and authenticated
gh auth status
```

## Installation

```bash
git clone https://github.com/mrf/pr-dashboard.git
cd pr-dashboard
npm install
```

## Configuration

Edit `config.yaml` to specify which repositories to track:

```yaml
repos:
  - owner/repo-name
  - another-org/another-repo
  - your-username/your-repo
```

## Usage

```bash
npm start
```

Then open http://localhost:3000 in your browser.

To use a different port:

```bash
PORT=3001 npm start
```

## How It Works

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│                 │     │                 │     │                 │
│  Browser UI     │────▶│  Node Server    │────▶│  gh CLI         │
│  (HTML/JS)      │     │  (localhost)    │     │  (subprocess)   │
│                 │◀────│                 │◀────│                 │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

1. Browser requests `/api/status`
2. Server reads `config.yaml` for repo list
3. Server spawns `gh pr status --json` for each repo (in parallel)
4. Server aggregates results into unified JSON
5. Browser renders the dashboard

## API

### GET /api/status

Returns aggregated PR status for all configured repos.

```json
{
  "repos": [
    {
      "name": "owner/repo",
      "createdByYou": [...],
      "needsReview": [...],
      "error": null
    }
  ],
  "currentUser": "your-github-username",
  "fetchedAt": "2025-12-04T12:00:00Z"
}
```

## License

[MIT](LICENSE)
