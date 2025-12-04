# PR Dashboard Architecture

Local web dashboard that aggregates PR status across multiple GitHub repos using `gh` CLI as the backend.

## Why This Approach

- **No auth complexity** - `gh` CLI handles GitHub authentication
- **No API rate limits** - Uses your existing `gh` session
- **Simple deployment** - Just `npm start`, no tokens to configure

## Components

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│                 │     │                 │     │                 │
│  Browser UI     │────▶│  Node Server    │────▶│  gh CLI         │
│  (HTML/JS)      │     │  (localhost)    │     │  (subprocess)   │
│                 │◀────│                 │◀────│                 │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

## Data Flow

1. Browser requests `/api/status`
2. Server reads `config.yaml` for repo list
3. Server spawns `gh pr status --json` for each repo (parallel)
4. Server aggregates results into unified JSON
5. Browser renders dashboard

## Files

```
pr-dashboard/
├── server.js        # Node HTTP server, spawns gh commands
├── config.yaml      # List of repos to track
├── public/
│   └── index.html   # Dashboard UI (vanilla HTML/JS)
└── package.json
```

## API

### GET /api/status

Returns aggregated PR status for all configured repos.

```json
{
  "repos": [
    {
      "name": "mrf/beads-synced",
      "currentBranch": null,
      "createdByYou": [
        {
          "number": 42,
          "title": "Add feature X",
          "url": "https://github.com/...",
          "state": "OPEN",
          "reviewDecision": "APPROVED",
          "updatedAt": "2025-12-04T..."
        }
      ],
      "needsReview": [],
      "error": null
    }
  ],
  "fetchedAt": "2025-12-04T12:00:00Z"
}
```

### GET /

Serves the static dashboard HTML.

## gh CLI Commands Used

```bash
# Get PR status as JSON for a specific repo
gh pr status -R owner/repo --json number,title,url,state,reviewDecision,updatedAt,author,headRefName

# Fields available:
# - number, title, url, state
# - reviewDecision (APPROVED, CHANGES_REQUESTED, REVIEW_REQUIRED)
# - statusCheckRollup (CI status)
# - updatedAt, createdAt
# - author, assignees, reviewRequests
```

## Config Format

```yaml
# config.yaml
repos:
  - mrf/beads-synced
  - mrf/branch-cleaner
  - some-org/some-repo
```

## UI Sections

1. **Needs Your Review** - PRs where you're a requested reviewer
2. **Your Open PRs** - PRs you created, grouped by status
3. **Recently Updated** - Activity across all tracked repos

## Future Ideas

- [ ] Auto-refresh on interval
- [ ] Desktop notifications for new review requests
- [ ] Filter by org/label
- [ ] Cache results to reduce gh calls
