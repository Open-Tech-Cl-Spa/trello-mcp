#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import https from "node:https";
import { URL } from "node:url";

const API_KEY = process.env.TRELLO_API_KEY;
const TOKEN = process.env.TRELLO_TOKEN;
const BASE_HOST = "api.trello.com";
const BASE_PATH = "/1";

if (!API_KEY || !TOKEN) {
  console.error("Missing TRELLO_API_KEY or TRELLO_TOKEN environment variables");
  process.exit(1);
}

function trelloFetch(path, options = {}) {
  return new Promise((resolve, reject) => {
    const method = options.method || "GET";

    // Build URL with query params
    const url = new URL(`https://${BASE_HOST}${BASE_PATH}${path}`);
    url.searchParams.set("key", API_KEY);
    url.searchParams.set("token", TOKEN);

    if (options.params) {
      for (const [k, v] of Object.entries(options.params)) {
        if (v !== null && v !== undefined) {
          url.searchParams.set(k, String(v));
        }
      }
    }

    const headers = { Accept: "application/json" };
    let bodyData;

    if (options.body) {
      bodyData = JSON.stringify(options.body);
      headers["Content-Type"] = "application/json";
      headers["Content-Length"] = Buffer.byteLength(bodyData);
    }

    const reqOptions = {
      hostname: BASE_HOST,
      path: url.pathname + url.search,
      method,
      headers,
      timeout: 30000,
    };

    const req = https.request(reqOptions, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        if (res.statusCode >= 400) {
          reject(new Error(`Trello API ${method} ${path} failed (${res.statusCode}): ${data}`));
        } else {
          try {
            resolve(JSON.parse(data));
          } catch {
            resolve(data);
          }
        }
      });
    });

    req.on("error", (err) => {
      reject(new Error(`Network error calling Trello API ${method} ${path}: ${err.message}`));
    });

    req.on("timeout", () => {
      req.destroy();
      reject(new Error(`Timeout calling Trello API ${method} ${path}`));
    });

    if (bodyData) req.write(bodyData);
    req.end();
  });
}

const server = new McpServer({ name: "trello", version: "0.1.0" });

// BOARDS
server.tool("list_boards", "List all boards for the authenticated user.", {}, async () => {
  const boards = await trelloFetch("/members/me/boards", { params: { fields: "name,url,shortUrl,closed,idOrganization" } });
  return { content: [{ type: "text", text: JSON.stringify(boards, null, 2) }] };
});

server.tool("get_board", "Get details of a specific board.", { board_id: z.string().describe("The Trello board ID") }, async ({ board_id }) => {
  const board = await trelloFetch(`/boards/${board_id}`, { params: { fields: "name,url,desc,closed,idOrganization", lists: "open", labels: "all", members: "all" } });
  return { content: [{ type: "text", text: JSON.stringify(board, null, 2) }] };
});

server.tool("create_board", "Create a new Trello board.", {
  name: z.string().describe("Name of the board"),
  description: z.string().optional().describe("Board description"),
  organization_id: z.string().optional().describe("Workspace/organization ID"),
  default_lists: z.boolean().optional().default(false).describe("Create default lists"),
}, async ({ name, description, organization_id, default_lists }) => {
  const params = { name, defaultLists: String(default_lists) };
  if (description) params.desc = description;
  if (organization_id) params.idOrganization = organization_id;
  const board = await trelloFetch("/boards", { method: "POST", params });
  return { content: [{ type: "text", text: JSON.stringify(board, null, 2) }] };
});

// LISTS
server.tool("list_lists", "Get all lists on a board.", { board_id: z.string().describe("The Trello board ID") }, async ({ board_id }) => {
  const lists = await trelloFetch(`/boards/${board_id}/lists`, { params: { fields: "name,pos,closed" } });
  return { content: [{ type: "text", text: JSON.stringify(lists, null, 2) }] };
});

server.tool("create_list", "Create a new list on a board.", {
  board_id: z.string().describe("The Trello board ID"),
  name: z.string().describe("Name of the list"),
  position: z.string().optional().default("bottom").describe("Position: top, bottom, or number"),
}, async ({ board_id, name, position }) => {
  const list = await trelloFetch("/lists", { method: "POST", params: { name, idBoard: board_id, pos: position } });
  return { content: [{ type: "text", text: JSON.stringify(list, null, 2) }] };
});

// CARDS
server.tool("list_cards", "Get cards on a board or list.", {
  board_id: z.string().optional().describe("Board ID"),
  list_id: z.string().optional().describe("List ID"),
}, async ({ board_id, list_id }) => {
  const path = list_id ? `/lists/${list_id}/cards` : `/boards/${board_id}/cards`;
  const cards = await trelloFetch(path, { params: { fields: "name,desc,idList,labels,due,pos,shortUrl,closed" } });
  return { content: [{ type: "text", text: JSON.stringify(cards, null, 2) }] };
});

server.tool("get_card", "Get full details of a card.", { card_id: z.string().describe("The card ID") }, async ({ card_id }) => {
  const card = await trelloFetch(`/cards/${card_id}`, { params: { fields: "name,desc,idList,idBoard,labels,due,pos,shortUrl,closed,idMembers", members: "true", checklists: "all" } });
  return { content: [{ type: "text", text: JSON.stringify(card, null, 2) }] };
});

server.tool("create_card", "Create a new card in a list.", {
  list_id: z.string().describe("The list ID"),
  name: z.string().describe("Card title"),
  description: z.string().optional().describe("Card description (Markdown)"),
  position: z.string().optional().default("bottom").describe("Position"),
  due_date: z.string().optional().describe("Due date ISO 8601"),
  label_ids: z.string().optional().describe("Comma-separated label IDs"),
  member_ids: z.string().optional().describe("Comma-separated member IDs"),
}, async ({ list_id, name, description, position, due_date, label_ids, member_ids }) => {
  const params = { idList: list_id, name, pos: position };
  if (description) params.desc = description;
  if (due_date) params.due = due_date;
  if (label_ids) params.idLabels = label_ids;
  if (member_ids) params.idMembers = member_ids;
  const card = await trelloFetch("/cards", { method: "POST", params });
  return { content: [{ type: "text", text: JSON.stringify(card, null, 2) }] };
});

server.tool("update_card", "Update a card's properties.", {
  card_id: z.string().describe("The card ID"),
  name: z.string().optional().describe("New title"),
  description: z.string().optional().describe("New description"),
  list_id: z.string().optional().describe("Move to list ID"),
  due_date: z.string().optional().describe("New due date or empty to remove"),
  closed: z.boolean().optional().describe("Archive/unarchive"),
  position: z.string().optional().describe("New position"),
}, async ({ card_id, name, description, list_id, due_date, closed, position }) => {
  const params = {};
  if (name !== undefined) params.name = name;
  if (description !== undefined) params.desc = description;
  if (list_id !== undefined) params.idList = list_id;
  if (due_date !== undefined) params.due = due_date || null;
  if (closed !== undefined) params.closed = String(closed);
  if (position !== undefined) params.pos = position;
  const card = await trelloFetch(`/cards/${card_id}`, { method: "PUT", params });
  return { content: [{ type: "text", text: JSON.stringify(card, null, 2) }] };
});

server.tool("delete_card", "Delete a card.", { card_id: z.string().describe("The card ID") }, async ({ card_id }) => {
  await trelloFetch(`/cards/${card_id}`, { method: "DELETE" });
  return { content: [{ type: "text", text: `Card ${card_id} deleted.` }] };
});

server.tool("move_card", "Move a card to a different list/board.", {
  card_id: z.string().describe("The card ID"),
  list_id: z.string().describe("Target list ID"),
  board_id: z.string().optional().describe("Target board ID"),
  position: z.string().optional().default("bottom").describe("Position"),
}, async ({ card_id, list_id, board_id, position }) => {
  const params = { idList: list_id, pos: position };
  if (board_id) params.idBoard = board_id;
  const card = await trelloFetch(`/cards/${card_id}`, { method: "PUT", params });
  return { content: [{ type: "text", text: JSON.stringify(card, null, 2) }] };
});

// LABELS
server.tool("list_labels", "Get all labels on a board.", { board_id: z.string().describe("Board ID") }, async ({ board_id }) => {
  const labels = await trelloFetch(`/boards/${board_id}/labels`);
  return { content: [{ type: "text", text: JSON.stringify(labels, null, 2) }] };
});

server.tool("create_label", "Create a label on a board.", {
  board_id: z.string().describe("Board ID"),
  name: z.string().describe("Label name"),
  color: z.string().describe("Color: green, yellow, orange, red, purple, blue, sky, lime, pink, black"),
}, async ({ board_id, name, color }) => {
  const label = await trelloFetch("/labels", { method: "POST", params: { name, color, idBoard: board_id } });
  return { content: [{ type: "text", text: JSON.stringify(label, null, 2) }] };
});

// MEMBERS
server.tool("list_board_members", "Get board members.", { board_id: z.string().describe("Board ID") }, async ({ board_id }) => {
  const members = await trelloFetch(`/boards/${board_id}/members`);
  return { content: [{ type: "text", text: JSON.stringify(members, null, 2) }] };
});

server.tool("invite_to_board", "Invite a member by email.", {
  board_id: z.string().describe("Board ID"),
  email: z.string().describe("Email to invite"),
  member_type: z.string().optional().default("normal").describe("Type: admin, normal, observer"),
}, async ({ board_id, email, member_type }) => {
  const result = await trelloFetch(`/boards/${board_id}/members`, { method: "PUT", params: { email, type: member_type } });
  return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
});

// CHECKLISTS
server.tool("add_checklist", "Add a checklist to a card.", {
  card_id: z.string().describe("Card ID"),
  name: z.string().describe("Checklist name"),
  items: z.array(z.string()).optional().describe("Checklist items"),
}, async ({ card_id, name, items }) => {
  const checklist = await trelloFetch("/checklists", { method: "POST", params: { idCard: card_id, name } });
  if (items?.length) {
    for (const item of items) {
      await trelloFetch(`/checklists/${checklist.id}/checkItems`, { method: "POST", params: { name: item } });
    }
  }
  const full = await trelloFetch(`/checklists/${checklist.id}`, { params: { checkItems: "all" } });
  return { content: [{ type: "text", text: JSON.stringify(full, null, 2) }] };
});

// SEARCH
server.tool("search", "Search cards, boards, or members.", {
  query: z.string().describe("Search query"),
  model_types: z.string().optional().default("cards,boards").describe("Types: cards, boards, organizations, members"),
  cards_limit: z.number().optional().default(10).describe("Max cards"),
  boards_limit: z.number().optional().default(5).describe("Max boards"),
}, async ({ query, model_types, cards_limit, boards_limit }) => {
  const results = await trelloFetch("/search", { params: { query, modelTypes: model_types, cards_limit: String(cards_limit), boards_limit: String(boards_limit) } });
  return { content: [{ type: "text", text: JSON.stringify(results, null, 2) }] };
});

// ORGANIZATIONS
server.tool("list_organizations", "List workspaces.", {}, async () => {
  const orgs = await trelloFetch("/members/me/organizations", { params: { fields: "name,displayName,url,desc" } });
  return { content: [{ type: "text", text: JSON.stringify(orgs, null, 2) }] };
});

// COMMENTS
server.tool("add_comment", "Add a comment to a card.", {
  card_id: z.string().describe("Card ID"),
  text: z.string().describe("Comment text"),
}, async ({ card_id, text }) => {
  const comment = await trelloFetch(`/cards/${card_id}/actions/comments`, { method: "POST", params: { text } });
  return { content: [{ type: "text", text: JSON.stringify(comment, null, 2) }] };
});

const transport = new StdioServerTransport();
await server.connect(transport);
