import { Plugin } from 'vite';
import type { Connect, PreviewServer, ViteDevServer } from 'vite';
import type { IncomingMessage, ServerResponse } from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, 'src/data');
const RESUME_NAME_RE = /^resume_.+\.json$/;

const BLANK_RESUME = {
  name: '姓名',
  title: '职位',
  email: 'email@example.com',
  phone: '',
  education: {
    school: '学校',
    major: '专业',
    degree: '学位',
    period: '',
  },
  jobs: [
    { company: '公司', dept: '部门', role: '职位', period: '' },
  ],
  projects: [
    {
      name: '项目名称',
      company: '@公司',
      period: '',
      tags: ['Tag'],
      description: '项目描述',
      items: [['要点', '说明']],
    },
  ],
  skills: [['技能', '描述']],
};

function toResumeFilename(raw: string): string {
  let slug = raw.trim();
  if (slug.toLowerCase().endsWith('.json')) slug = slug.slice(0, -5);
  if (slug.startsWith('resume_')) slug = slug.slice(7);
  slug = slug
    .replace(/[^\w\u4e00-\u9fff-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64);
  if (!slug) slug = `untitled_${Date.now()}`;
  return `resume_${slug}.json`;
}

/** Only allow resume_*.json under src/data */
function resolveResumeFile(name: string): string | null {
  if (!name || !RESUME_NAME_RE.test(name)) return null;
  const filePath = path.resolve(DATA_DIR, name);
  if (!filePath.startsWith(DATA_DIR + path.sep)) return null;
  return filePath;
}

function listResumeFiles(): string[] {
  return fs
    .readdirSync(DATA_DIR)
    .filter((f) => RESUME_NAME_RE.test(f))
    .sort((a, b) => a.localeCompare(b));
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

function attachResumeApi(middlewares: Connect.Server) {
  middlewares.use(async (req, res, next) => {
    const url = req.url?.split('?')[0];

    if (url === '/api/resumes' && req.method === 'GET') {
      try {
        const files = listResumeFiles();
        sendJson(res, 200, { files, default: files[0] ?? null });
      } catch (e) {
        sendJson(res, 500, { error: String(e) });
      }
      return;
    }

    if (url === '/api/resume' && req.method === 'GET') {
      try {
        const qs = new URL(req.url || '', 'http://localhost').searchParams;
        const files = listResumeFiles();
        const name = qs.get('name') || files[0];
        if (!name) {
          sendJson(res, 404, { error: '未找到 resume_*.json 文件' });
          return;
        }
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

    if (url === '/api/create' && req.method === 'POST') {
      try {
        const body = await readBody(req);
        const parsed = body ? JSON.parse(body) : {};
        const filename = toResumeFilename(typeof parsed.name === 'string' ? parsed.name : '');
        const filePath = resolveResumeFile(filename);
        if (!filePath) {
          sendJson(res, 400, { success: false, error: `非法文件名: ${filename}` });
          return;
        }
        if (fs.existsSync(filePath)) {
          sendJson(res, 409, { success: false, error: `文件已存在: ${filename}` });
          return;
        }
        fs.writeFileSync(filePath, JSON.stringify(BLANK_RESUME, null, 2) + '\n', 'utf-8');
        sendJson(res, 200, { success: true, name: filename });
      } catch (e) {
        sendJson(res, 500, { success: false, error: String(e) });
      }
      return;
    }

    if (url === '/api/save' && req.method === 'POST') {
      try {
        const body = await readBody(req);
        const parsed = JSON.parse(body);
        const files = listResumeFiles();
        const name = typeof parsed.name === 'string' && parsed.name
          ? parsed.name
          : files[0];
        if (!name) {
          sendJson(res, 400, { success: false, error: '未找到可保存的 resume_*.json' });
          return;
        }
        const data = parsed.data != null ? parsed.data : parsed;
        const filePath = resolveResumeFile(name);
        if (!filePath) {
          sendJson(res, 400, { success: false, error: `非法文件名: ${name}（需匹配 resume_*.json）` });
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
}

export default function savePlugin(): Plugin {
  return {
    name: 'save-resume-json',
    configureServer(server: ViteDevServer) {
      attachResumeApi(server.middlewares);
    },
    configurePreviewServer(server: PreviewServer) {
      attachResumeApi(server.middlewares);
    },
  };
}
