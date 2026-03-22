# Trello MCP Plugin for Claude

Manage your Trello boards, cards, lists, labels, and members directly from Claude — no scripts, no context switching.

## What it does

This plugin adds 20 Trello tools to Claude via the Model Context Protocol (MCP), plus 3 skills for common workflows:

### Tools

| Tool | Description |
|------|-------------|
| list_boards | List all your boards |
| get_board | Get board details with lists, labels, members |
| create_board | Create a new board |
| list_lists | Get all lists (columns) on a board |
| create_list | Create a new list on a board |
| list_cards | Get cards on a board or list |
| get_card | Get full card details with checklists |
| create_card | Create a new card |
| update_card | Update card properties |
| delete_card | Delete a card |
| move_card | Move a card between lists/boards |
| list_labels | Get all labels on a board |
| create_label | Create a new label |
| list_board_members | Get board members |
| invite_to_board | Invite a member by email |
| add_checklist | Add a checklist to a card |
| add_comment | Comment on a card |
| search | Search across cards, boards, members |
| list_organizations | List workspaces |

### Skills

- **board-setup** — Create and configure boards with custom lists, labels, and members in one go
- **bulk-cards** — Create multiple cards at once from a list, JSON, or task descriptions
- **sprint-management** — Move cards, generate board status reports, manage workflow

## Setup

### 1. Get your Trello API credentials

1. Go to [trello.com/power-ups/admin](https://trello.com/power-ups/admin)
2. Create a new Power-Up (or use an existing one)
3. Go to the **API Key** section and generate a key
4. Click the **Token** link to generate a token with read/write access

### 2. Set environment variables

Add these to your shell profile (~/.zshrc, ~/.bashrc, etc.):

```bash
export TRELLO_API_KEY="your-api-key-here"
export TRELLO_TOKEN="your-token-here"
```

Then reload: `source ~/.zshrc`

### 3. Install the plugin

**Claude Code (CLI):**

Add the marketplace and install:
```bash
/plugin marketplace add Open-Tech-Cl-Spa/trello-mcp
/plugin install trello-mcp@trello-plugins
```

Or for quick testing without installing:
```bash
claude --plugin-dir /path/to/trello-mcp
```

**Claude Desktop:**

Edit `~/Library/Application Support/Claude/claude_desktop_config.json` and add:

```json
{
  "mcpServers": {
    "trello": {
      "command": "node",
      "args": ["/path/to/trello-mcp/servers/index.js"],
      "env": {
        "TRELLO_API_KEY": "your-api-key",
        "TRELLO_TOKEN": "your-token"
      }
    }
  }
}
```

## Usage examples

- "Create a Kanban board called 'Sprint 24' with Backlog, In Progress, Review, and Done"
- "Add these 10 tasks to the Backlog"
- "Move the login bug card to Code Review"
- "What cards are in progress right now?"
- "Invite maria@company.com as admin to the project board"
- "Show me a status report of the Sprint board"

## Requirements

- Node.js 18+
- Trello account with API access (free tier works)

## License

MIT — Open Tech SpA
