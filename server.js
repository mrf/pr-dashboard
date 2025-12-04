const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const yaml = require('js-yaml');

const PORT = process.env.PORT || 3000;
const CONFIG_PATH = path.join(__dirname, 'config.yaml');

let cachedUser = null;

function getCurrentUser() {
  return new Promise((resolve) => {
    if (cachedUser) {
      resolve(cachedUser);
      return;
    }

    const proc = spawn('gh', ['api', 'user', '--jq', '.login']);
    let stdout = '';

    proc.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    proc.on('close', (code) => {
      if (code === 0) {
        cachedUser = stdout.trim();
        resolve(cachedUser);
      } else {
        resolve(null);
      }
    });

    proc.on('error', () => {
      resolve(null);
    });
  });
}

function loadConfig() {
  try {
    const content = fs.readFileSync(CONFIG_PATH, 'utf8');
    return yaml.load(content);
  } catch (err) {
    console.error('Error loading config.yaml:', err.message);
    return { repos: [] };
  }
}

function runGhCommand(repo) {
  return new Promise((resolve) => {
    const fields = 'number,title,url,state,reviewDecision,updatedAt,author,headRefName,reviewRequests';
    const args = ['pr', 'status', '-R', repo, '--json', fields];

    const proc = spawn('gh', args);
    let stdout = '';
    let stderr = '';

    proc.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    proc.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    proc.on('close', (code) => {
      if (code !== 0) {
        resolve({
          name: repo,
          currentBranch: null,
          createdByYou: [],
          needsReview: [],
          error: stderr.trim() || `gh exited with code ${code}`
        });
        return;
      }

      try {
        const data = JSON.parse(stdout);
        resolve({
          name: repo,
          currentBranch: data.currentBranch || null,
          createdByYou: data.createdBy || [],
          needsReview: data.needsReview || [],
          error: null
        });
      } catch (parseErr) {
        resolve({
          name: repo,
          currentBranch: null,
          createdByYou: [],
          needsReview: [],
          error: `Failed to parse gh output: ${parseErr.message}`
        });
      }
    });

    proc.on('error', (err) => {
      resolve({
        name: repo,
        currentBranch: null,
        createdByYou: [],
        needsReview: [],
        error: `Failed to spawn gh: ${err.message}`
      });
    });
  });
}

async function fetchAllRepoStatus() {
  const config = loadConfig();
  const repos = config.repos || [];

  const [results, currentUser] = await Promise.all([
    Promise.all(repos.map(runGhCommand)),
    getCurrentUser()
  ]);

  return {
    repos: results,
    currentUser,
    fetchedAt: new Date().toISOString()
  };
}

function serveStaticFile(filePath, res) {
  const extMap = {
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.svg': 'image/svg+xml'
  };

  const ext = path.extname(filePath);
  const contentType = extMap[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found');
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === '/api/status' && req.method === 'GET') {
    try {
      const status = await fetchAllRepoStatus();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(status, null, 2));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  // Serve static files
  let filePath = path.join(__dirname, 'public', url.pathname);

  if (url.pathname === '/') {
    filePath = path.join(__dirname, 'public', 'index.html');
  }

  // Prevent directory traversal
  const publicDir = path.join(__dirname, 'public');
  if (!filePath.startsWith(publicDir)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('Forbidden');
    return;
  }

  serveStaticFile(filePath, res);
});

server.listen(PORT, () => {
  console.log(`PR Dashboard running at http://localhost:${PORT}`);
});
