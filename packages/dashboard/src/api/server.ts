import express from "express";
import { execFile } from "child_process";
import { promisify } from "util";

const exec = promisify(execFile);

const app = express();
app.use(express.json());

const BD_PATH = process.env.BD_PATH || process.cwd();
const PORT = Number(process.env.API_PORT) || 3001;

async function bd(args: string[]): Promise<unknown> {
  const { stdout, stderr } = await exec("bd", [...args, "--json"], {
    cwd: BD_PATH,
    timeout: 30_000,
  });
  const out = stdout.trim();
  const err = stderr.trim();

  // bd sometimes writes errors to stderr/stdout with exit code 0
  if (err && /error|Error|cannot|failed/i.test(err)) {
    throw new Error(err);
  }

  // stdout might contain an error message instead of JSON
  if (out && !out.startsWith("[") && !out.startsWith("{")) {
    if (/error|Error|cannot|failed/i.test(out)) {
      throw new Error(out);
    }
    return null;
  }

  return out ? JSON.parse(out) : null;
}

// GET /api/issues
app.get("/api/issues", async (req, res) => {
  try {
    const args = ["list"];
    // bd list excludes closed issues by default; use "all" to include them
    args.push("--status", req.query.status ? String(req.query.status) : "all");
    if (req.query.label) args.push("--label", String(req.query.label));
    res.json(await bd(args));
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/issues/ready — must come before /api/issues/:id
app.get("/api/issues/ready", async (_req, res) => {
  try {
    res.json(await bd(["ready"]));
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/issues/blocked
app.get("/api/issues/blocked", async (_req, res) => {
  try {
    res.json(await bd(["blocked"]));
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/issues/:id
app.get("/api/issues/:id", async (req, res) => {
  try {
    const data = await bd(["show", req.params.id]);
    // bd show returns an array with one element
    const issue = Array.isArray(data) ? data[0] : data;
    res.json(issue);
  } catch (e: any) {
    if (e.message?.includes("not found")) {
      res.status(404).json({ error: "Issue not found" });
    } else {
      res.status(500).json({ error: e.message });
    }
  }
});

// GET /api/stats
app.get("/api/stats", async (_req, res) => {
  try {
    const data = (await bd(["stats"])) as any;
    // bd stats wraps data in {summary: ...}
    res.json(data?.summary ?? data);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/deps/tree/:id
app.get("/api/deps/tree/:id", async (req, res) => {
  try {
    res.json(await bd(["dep", "tree", req.params.id]));
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/issues
app.post("/api/issues", async (req, res) => {
  try {
    const { title, description, priority, type, labels } = req.body;
    const args = ["create", title];
    if (priority !== undefined) args.push("-p", String(priority));
    if (type) args.push("-t", type);
    if (description) args.push("-d", description);
    if (labels && labels.length > 0) {
      for (const label of labels) {
        args.push("-l", label);
      }
    }
    res.status(201).json(await bd(args));
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// PUT /api/issues/:id
app.put("/api/issues/:id", async (req, res) => {
  try {
    const { title, status, priority, assignee, claim } = req.body;
    const args = ["update", req.params.id];
    if (title) args.push("--title", title);
    if (status) args.push("--status", status);
    if (priority !== undefined) args.push("-p", String(priority));
    if (assignee) args.push("--assignee", assignee);
    if (claim) args.push("--claim");
    const data = await bd(args);
    res.json(data ?? { ok: true });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/issues/:id/close
app.post("/api/issues/:id/close", async (req, res) => {
  try {
    const args = ["close", req.params.id];
    if (req.body?.reason) args.push("--reason", req.body.reason);
    const data = await bd(args);
    res.json(data ?? { ok: true });
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

// POST /api/issues/:id/reopen
app.post("/api/issues/:id/reopen", async (req, res) => {
  try {
    const data = await bd(["reopen", req.params.id]);
    res.json(data ?? { ok: true });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/deps
app.post("/api/deps", async (req, res) => {
  try {
    const { child, parent } = req.body;
    const data = await bd(["dep", "add", child, parent]);
    res.json(data ?? { ok: true });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// DELETE /api/deps
app.delete("/api/deps", async (req, res) => {
  try {
    const { child, parent } = req.body;
    const data = await bd(["dep", "remove", child, parent]);
    res.json(data ?? { ok: true });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/issues/:id/labels
app.post("/api/issues/:id/labels", async (req, res) => {
  try {
    const data = await bd(["label", "add", req.params.id, req.body.label]);
    res.json(data ?? { ok: true });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// DELETE /api/issues/:id/labels/:label
app.delete("/api/issues/:id/labels/:label", async (req, res) => {
  try {
    const data = await bd([
      "label",
      "remove",
      req.params.id,
      req.params.label,
    ]);
    res.json(data ?? { ok: true });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/issues/:id/comments
app.post("/api/issues/:id/comments", async (req, res) => {
  try {
    const data = await bd([
      "comment",
      "add",
      req.params.id,
      "-m",
      req.body.body,
    ]);
    res.json(data ?? { ok: true });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(PORT, () => {
  console.log(`Beads API server running on http://localhost:${PORT}`);
  console.log(`BD_PATH: ${BD_PATH}`);
});
