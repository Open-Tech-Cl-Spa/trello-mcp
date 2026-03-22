---
name: board-setup
description: >
  Set up and configure Trello boards with custom lists, labels, and members.
  Use when the user asks to "create a Trello board", "set up a project board",
  "configure board columns", "add labels to board", or needs a new board
  with a specific workflow structure (Kanban, Scrum, custom).
---

# Board Setup

Create and configure Trello boards with a complete structure in one go.

## Workflow

1. Ask the user (if not specified):
   - Board name and description
   - Workspace (use list_organizations to show options)
   - List structure (default: Backlog, In Progress, Code Review, QA/Testing, Done)
   - Labels needed (e.g., bug, feature, improvement, urgent)
   - Members to invite (emails)

2. Create the board using create_board with default_lists: false

3. Create lists in reverse order (Trello adds to the left, so last created appears first)

4. Create labels using create_label for each category

5. Invite members using invite_to_board

6. Report the final board URL and structure

## Common Board Templates

**Kanban (Software):**
Lists: Backlog, Ready, In Progress, Code Review, QA, Done
Labels: bug (red), feature (green), improvement (blue), urgent (orange), docs (purple)

**Scrum Sprint:**
Lists: Product Backlog, Sprint Backlog, In Progress, Review, Done, Blocked
Labels: story (green), bug (red), task (blue), spike (purple), chore (yellow)

**Simple Project:**
Lists: To Do, Doing, Done
Labels: high (red), medium (orange), low (green)
