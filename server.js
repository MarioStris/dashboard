import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { watch } from 'chokidar';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = process.env.PROJECT_ROOT || path.resolve(__dirname, '../..');
const PORT = process.env.PORT || 3001;

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: { origin: /^https?:\/\/localhost(:\d+)?$/, methods: ['GET', 'POST'] },
  pingTimeout: 60000,
  pingInterval: 25000,
  transports: ['websocket', 'polling'],
});

app.use(cors());
app.use(express.json());

// ── Log file watcher ─────────────────────────────────────────────
const logsDir = path.join(PROJECT_ROOT, 'logs');
const logFile = path.join(logsDir, 'activity.jsonl');
let lastLogSize = 0;

if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });

try { lastLogSize = fs.statSync(logFile).size; } catch { /* not yet */ }

const logWatcher = watch(logFile, { persistent: true, awaitWriteFinish: { stabilityThreshold: 200 } });
logWatcher.on('change', () => {
  try {
    const stat = fs.statSync(logFile);
    if (stat.size <= lastLogSize) return;
    const fd = fs.openSync(logFile, 'r');
    const buf = Buffer.alloc(stat.size - lastLogSize);
    fs.readSync(fd, buf, 0, buf.length, lastLogSize);
    fs.closeSync(fd);
    lastLogSize = stat.size;
    for (const line of buf.toString('utf-8').split('\n').filter(Boolean)) {
      try { io.emit('agent-event', JSON.parse(line)); } catch { /* skip */ }
    }
  } catch { /* ignore */ }
});
logWatcher.on('add', () => {
  try { lastLogSize = fs.statSync(logFile).size; } catch { /* ignore */ }
});

// ── Project file watcher ─────────────────────────────────────────
const buildWatchPaths = () => {
  const paths = [];
  const skipDirs = new Set(['node_modules', '.git', 'dist', '.next', '.expo', 'build', 'coverage']);

  // Root level dirs
  for (const dir of ['docs', 'src', 'tests']) {
    const p = path.join(PROJECT_ROOT, dir);
    if (fs.existsSync(p)) paths.push(p);
  }

  // Project subdirectories
  const projectsDir = path.join(PROJECT_ROOT, 'projects');
  if (fs.existsSync(projectsDir)) {
    for (const entry of fs.readdirSync(projectsDir, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name.startsWith('.') || skipDirs.has(entry.name)) continue;
      const projectPath = path.join(projectsDir, entry.name);
      // Add all code directories inside the project
      for (const sub of fs.readdirSync(projectPath, { withFileTypes: true })) {
        if (!sub.isDirectory() || sub.name.startsWith('.') || skipDirs.has(sub.name)) continue;
        paths.push(path.join(projectPath, sub.name));
      }
    }
  }

  return paths;
};

const fileWatcher = watch(
  buildWatchPaths(),
  { persistent: true, ignoreInitial: true, ignored: /(node_modules|\.git)/, depth: 5 },
);
const relPath = (p) => path.relative(PROJECT_ROOT, p).replace(/\\/g, '/');
fileWatcher
  .on('add', (p) => io.emit('file-change', { path: relPath(p), type: 'add' }))
  .on('change', (p) => io.emit('file-change', { path: relPath(p), type: 'change' }))
  .on('unlink', (p) => io.emit('file-change', { path: relPath(p), type: 'unlink' }));

// ── API Routes ───────────────────────────────────────────────────

app.get('/api/logs', (_req, res) => {
  try {
    const centralLogFile = path.join(PROJECT_ROOT, 'logs', 'activity.jsonl');
    if (!fs.existsSync(centralLogFile)) return res.json([]);

    let events = fs.readFileSync(centralLogFile, 'utf-8')
      .split('\n').filter(Boolean)
      .map(l => { try { return JSON.parse(l); } catch { return null; } })
      .filter(Boolean);

    // Filter by project path - match events where file path starts with project path
    if (_req.query.project) {
      const projectPath = _req.query.project;
      const normalize = (p) => (p || '').replace(/\\\\/g, '\\').replace(/\//g, '\\').toLowerCase();
      const normalizedProject = normalize(projectPath);
      // Also extract project name for fuzzy matching (handles moved projects)
      const projectName = path.basename(projectPath).toLowerCase();

      events = events.filter(e => {
        const filePath = e.file || e.tool_input?.file || '';
        if (filePath) {
          const normalizedFile = normalize(filePath);
          // Exact path prefix match
          if (normalizedFile.startsWith(normalizedProject)) return true;
          // Name-based match: file path contains \projectName\
          if (normalizedFile.includes('\\' + projectName + '\\')) return true;
        }
        // Check cwd for session events
        if (e.cwd) {
          const normalizedCwd = normalize(e.cwd);
          if (normalizedCwd.startsWith(normalizedProject)) return true;
          if (normalizedCwd.includes('\\' + projectName + '\\') || normalizedCwd.endsWith('\\' + projectName)) return true;
        }
        return false;
      });
    }

    // Additional filters
    if (_req.query.agent) events = events.filter(e => e.agent === _req.query.agent);
    if (_req.query.phase) events = events.filter(e => String(e.phase) === _req.query.phase);
    if (_req.query.since) {
      const since = new Date(_req.query.since);
      events = events.filter(e => new Date(e.ts) > since);
    }
    res.json(events);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/files', (_req, res) => {
  try {
    const projectPath = _req.query.project || PROJECT_ROOT;
    const results = [];
    const skip = new Set(['node_modules', '.git', '.claude', 'dist', '.next', 'build', '.expo', 'web-build', 'web-build-test', 'coverage', '.cache']);

    const scan = (dir, prefix) => {
      if (!fs.existsSync(dir)) return;
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (skip.has(entry.name)) continue;
        const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          results.push({ path: rel, type: 'dir' });
          scan(full, rel);
        } else {
          const s = fs.statSync(full);
          results.push({ path: rel, type: 'file', size: s.size, modified: s.mtime.toISOString() });
        }
      }
    };

    // Scan all top-level directories (except skipped ones)
    if (fs.existsSync(projectPath)) {
      for (const entry of fs.readdirSync(projectPath, { withFileTypes: true })) {
        if (skip.has(entry.name) || entry.name.startsWith('.')) continue;
        const full = path.join(projectPath, entry.name);
        if (entry.isDirectory()) {
          scan(full, entry.name);
        } else {
          // Include top-level files too (package.json, tsconfig.json, etc.)
          const s = fs.statSync(full);
          results.push({ path: entry.name, type: 'file', size: s.size, modified: s.mtime.toISOString() });
        }
      }
    }

    res.json(results);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/file/*', (req, res) => {
  try {
    const projectPath = req.query.project || PROJECT_ROOT;
    const rel = req.params[0];
    const full = path.resolve(projectPath, rel);
    if (!full.startsWith(projectPath)) return res.status(403).json({ error: 'Access denied' });
    if (!fs.existsSync(full)) return res.status(404).json({ error: 'Not found' });
    const content = fs.readFileSync(full, 'utf-8');
    res.json({ path: rel, content, lines: content.split('\n').length, size: fs.statSync(full).size });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/feedback', (req, res) => {
  try {
    const entry = JSON.stringify({ ts: new Date().toISOString(), ...req.body, read: false });
    fs.appendFileSync(path.join(logsDir, 'user-feedback.jsonl'), entry + '\n');
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/projects', (_req, res) => {
  try {
    const base = PROJECT_ROOT;
    const skip = new Set(['node_modules', '.git', '.claude', 'logs', 'docs', 'dist', '.next', 'infra']);
    const projects = [];

    // Include root project itself
    const rootHasLogs = fs.existsSync(path.join(base, 'logs', 'activity.jsonl'));
    let rootLastActivity = null;
    try { rootLastActivity = fs.statSync(path.join(base, 'logs', 'activity.jsonl')).mtime.toISOString(); } catch { /* */ }
    projects.push({ name: path.basename(base), path: base, hasLogs: rootHasLogs, lastActivity: rootLastActivity, isRoot: true });

    // Scan first level subdirectories (skip 'projects' here)
    for (const entry of fs.readdirSync(base, { withFileTypes: true })) {
      if (!entry.isDirectory() || skip.has(entry.name) || entry.name.startsWith('.') || entry.name === 'projects') continue;
      const full = path.join(base, entry.name);
      const hasPkg = fs.existsSync(path.join(full, 'package.json'));
      const hasClaude = fs.existsSync(path.join(full, '.claude'));
      if (hasPkg || hasClaude) {
        const hasLogs = fs.existsSync(path.join(full, 'logs', 'activity.jsonl'));
        let lastActivity = null;
        try { lastActivity = fs.statSync(path.join(full, 'logs', 'activity.jsonl')).mtime.toISOString(); } catch { /* */ }
        projects.push({ name: entry.name, path: full, hasLogs, lastActivity, isRoot: false });
      }
    }

    // Now scan inside projects/ subdirectory
    const projectsDir = path.join(base, 'projects');
    if (fs.existsSync(projectsDir)) {
      for (const entry of fs.readdirSync(projectsDir, { withFileTypes: true })) {
        if (!entry.isDirectory() || skip.has(entry.name) || entry.name.startsWith('.')) continue;
        const full = path.join(projectsDir, entry.name);
        const hasPkg = fs.existsSync(path.join(full, 'package.json'));
        const hasClaude = fs.existsSync(path.join(full, '.claude'));
        if (hasPkg || hasClaude) {
          const hasLogs = fs.existsSync(path.join(full, 'logs', 'activity.jsonl'));
          let lastActivity = null;
          try { lastActivity = fs.statSync(path.join(full, 'logs', 'activity.jsonl')).mtime.toISOString(); } catch { /* */ }
          projects.push({ name: entry.name, path: full, hasLogs, lastActivity, isRoot: false });
        }
      }
    }

    res.json(projects);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── Serve built frontend in production ────────────────────────────
const distDir = path.join(__dirname, 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (_req, res, next) => {
    if (_req.path.startsWith('/api') || _req.path.startsWith('/socket.io')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

// ── Socket.IO ────────────────────────────────────────────────────
io.on('connection', (socket) => {
  console.log('  Client connected:', socket.id);
  socket.on('disconnect', () => console.log('  Client disconnected:', socket.id));
});

// ── Start ────────────────────────────────────────────────────────
server.listen(PORT, () => {
  console.log(`\n  ◆ Agent Hub Server`);
  console.log(`    http://localhost:${PORT}`);
  console.log(`    Watching: ${PROJECT_ROOT}\n`);
});
