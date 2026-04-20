# Depgraph

Interactive dependency graph visualizer for monorepos. See which packages are affected by a change, how risky it is, and which tests to run.

## Problem

In a large monorepo, changing one package means you don't know which others depend on it. You either over-test everything or miss critical tests. Depgraph solves this by showing you the full affected dependency chain.

## Features

- **Interactive graph** — hierarchical visualization of your dependency graph in the browser
- **Depth-based risk scoring** — understand how far a change can ripple through your monorepo
- **Test commands** — exact `pnpm --filter` commands for every affected package
- **Git-diff detection** — auto-detect which packages changed since your last commit
- **CI-friendly JSON output** — pipe results into your pipeline

## Installation

```bash
# Clone the repo
git clone https://github.com/zunzunn/Depgraph.git
cd Depgraph

# Install dependencies
npm install
```

## CLI Usage

```bash
# Analyze a specific package
npx tsx src/cli/index.ts @scope/shared

# List all packages in the workspace
npx tsx src/cli/index.ts --list

# Use git-diff to auto-detect changed packages
npx tsx src/cli/index.ts

# JSON output for CI pipelines
npx tsx src/cli/index.ts @scope/shared --format json

# Serve the interactive web UI
npx tsx src/cli/index.ts --serve

# Point to a different workspace root
npx tsx src/cli/index.ts @scope/shared --root /path/to/monorepo
```

## Web UI

```bash
npx tsx src/cli/index.ts --serve
# Opens at http://localhost:5173
```

The web UI shows:
- **Sidebar** — searchable package list with risk level badges
- **Graph** — React Flow + Dagre hierarchical layout, click to bounce & highlight dependents
- **Details panel** — depth, risk, path, dependencies, and copyable test command
- **Filter bar** — filter by depth (0-1, 0-2, 0-3+)

## How It Works

```
package.json + workspaces
         ↓
    Parser (builds DAG)
         ↓
    Resolver (reverse traversal)
         ↓
    Scorer (depth-based risk)
         ↓
    Output (CLI print / JSON / Web UI)
```

**Risk levels:**
| Depth | Risk | Meaning |
|-------|------|---------|
| 0 | HIGH | The package itself — always run its tests |
| 1-2 | MEDIUM | Direct/transitive dependents |
| 3+ | LOW | Deep transitive — still affected but lower urgency |

## Project Structure

```
src/
├── engine/
│   ├── parser.ts        # Reads package.json + workspaces → DAG
│   ├── resolver.ts      # Reverse dependency traversal (BFS)
│   ├── scorer.ts        # Depth-based risk scoring
│   ├── git-detector.ts  # git diff → changed packages
│   └── types.ts         # Shared TypeScript interfaces
├── cli/
│   └── index.ts         # CLI entrypoint (Commander.js)
├── web/
│   ├── App.tsx          # Root layout
│   ├── components/
│   │   ├── GraphView.tsx    # React Flow + Dagre
│   │   ├── Sidebar.tsx      # Package list
│   │   ├── DetailsPanel.tsx # Selected package details
│   │   └── FilterBar.tsx    # Depth filter controls
│   └── hooks/
│       └── useGraph.ts  # Graph data → React bridge
└── shared/
    └── output.ts        # CLI and JSON formatters
```

## Tech Stack

- **React Flow** — node/edge graph rendering with pan & zoom
- **Dagre** — hierarchical layout algorithm
- **Vite** — dev server and build
- **TypeScript** — shared types between CLI and web
- **Vitest** — unit tests

## Running Tests

```bash
npm test
```

## CI Integration

```yaml
# GitHub Actions example
- name: Find affected packages
  run: |
    CHANGED=$(npx tsx src/cli/index.ts @scope/shared --format json | jq -r '.affected[].name')
    echo "Affected: $CHANGED"
- name: Run tests
  run: |
    npx tsx src/cli/index.ts @scope/shared --affected | xargs pnpm test
```

## Requirements

- Node.js 18+
- Works with npm/yarn/pnpm workspaces
