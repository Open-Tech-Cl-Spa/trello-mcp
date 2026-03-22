---
name: sprint-management
description: >
  Manage Trello board workflow — move cards between lists, update statuses,
  review board state, and generate reports. Use when the user asks to
  "move cards", "update card status", "show board status", "what's in progress",
  "sprint review", "move to done", "archive completed cards", or needs
  help managing their Kanban/Scrum workflow on Trello.
---

# Sprint & Workflow Management

Manage cards across Trello board columns and generate status reports.

## Common Actions

### Move Cards
Use move_card or update_card with list_id to move cards between columns.
Always confirm which card(s) the user means if ambiguous.

### Board Status Report
1. Use list_lists to get all columns
2. Use list_cards with board_id to get all cards
3. Group cards by list and present a summary

### Update Cards
Use update_card to change title, description, due dates, archive, or reposition.

### Add Comments
Use add_comment to add progress notes or review feedback to cards.
