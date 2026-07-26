import { Plugin } from 'vite';
import type { IncomingMessage, ServerResponse } from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, 'src/data');

/** Only allow resume*.json under src/data */
function resolveResumeFile(name: string): string | null {
  if (!name || !/^resume[\w.-]*\.json$/.test(name)) return null;
  const filePath = path.resolve(DATA_DIR, name);
  if (!filePath.startsWith(DATA_DIR + path.sep) && filePath !== DATA_DIR) return null;
  return filePath;
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk: string) => { body += chunk; });
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(payload));
}

export default function savePlugin(): Plugin {
  return {
    name: 'save-resume-json',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url?.split('?')[0];

        if (url === '/api/resumes' && req.method === 'GET') {
          try {
            const files = fs
              .readdirSync(DATA_DIR)
              .filter((f) => /^resume[\w.-]*\.json$/.test(f))
              .sort((a, b) => {
                if (a === 'resume.json') return -1;
                if (b === 'resume.json') return 1;
                return a.localeCompare(b);
              });
            sendJson(res, 200, { files });
          } catch (e) {
            sendJson(res, 500, { error: String(e) });
          }
          return;
        }

        if (url === '/api/resume' && req.method === 'GET') {
          try {
            const qs = new URL(req.url || '', 'http://localhost').searchParams;
            const name = qs.get('name') || 'resume.json';
            const filePath = resolveResumeFile(name);
            if (!filePath || !fs.existsSync(filePath)) {
              sendJson(res, 404, { error: `文件不存在: ${name}` });
              return;
            }
            const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
            sendJson(res, 200, { name, data });
          } catch (e) {
            sendJson(res, 500, { error: String(e) });
          }
          return;
        }

        if (url === '/api/save' && req.method === 'POST') {
          try {
            const body = await readBody(req);
            const parsed = JSON.parse(body);
            const name = typeof parsed.name === 'string' && parsed.data != null
              ? parsed.name
              : 'resume.json';
            const data = parsed.data != null ? parsed.data : parsed;
            const filePath = resolveResumeFile(name);
            if (!filePath) {
              sendJson(res, 400, { success: false, error: `非法文件名: ${name}` });
              return;
            }
            fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf-8');
            sendJson(res, 200, { success: true, name });
          } catch (e) {
            sendJson(res, 500, { success: false, error: String(e) });
          }
          return;
        }

        next();
      });
    },
  };
}
