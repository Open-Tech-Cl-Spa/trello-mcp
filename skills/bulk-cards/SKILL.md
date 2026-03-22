---
name: bulk-cards
description: >
  Create multiple Trello cards at once from a list, JSON, or task descriptions.
  Use when the user asks to "create multiple cards", "bulk upload tasks",
  "add these tasks to Trello", "import cards from a list", or provides
  a set of tasks/issues/tickets to add to a board.
---

# Bulk Card Creation

Create multiple cards on a Trello board efficiently.

## Workflow

1. Identify the target board and list:
   - Use list_boards to find the board
   - Use list_lists to find the target list (usually Backlog or To Do)

2. Parse the user's input into individual cards. Accept:
   - Plain text list (one task per line)
   - JSON array with name/description fields
   - Structured descriptions with categories/labels

3. For each card, use create_card with:
   - list_id: target list
   - name: card title
   - description: detailed description (Markdown supported)
   - label_ids: if categories map to existing labels (use list_labels first)

4. Create cards sequentially, reporting progress every 5 cards

5. Summarize: total created, board URL, any failures
