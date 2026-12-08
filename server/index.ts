import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';

import { RoomError, RoomStore } from '../src/game/rooms';

const store = new RoomStore();
const port = Number(process.env.PORT ?? 8787);

const cors = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET,POST,OPTIONS',
  'access-control-allow-headers': 'content-type',
};

function send(res: ServerResponse, status: number, body: unknown = null) {
  const headers = { ...cors, 'content-type': 'application/json' };
  if (body == null) {
    res.writeHead(status, cors);
    res.end();
    return;
  }
  res.writeHead(status, headers);
  res.end(JSON.stringify(body));
}

function readBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > 8192) {
        reject(new Error('too-large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown);
      } catch {
        reject(new Error('bad-json'));
      }
    });
    req.on('error', reject);
  });
}

function statusFor(error: RoomError): number {
  if (error.code === 'missing') return 404;
  if (error.code === 'full') return 409;
  return 400;
}

async function handle(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);
  if (req.method === 'OPTIONS') {
    send(res, 204);
    return;
  }
  if (req.method === 'GET' && url.pathname === '/health') {
    send(res, 200, { ok: true });
    return;
  }

  const roomPath = url.pathname.match(/^\/rooms\/([A-Za-z]{4})$/);
  const joinPath = url.pathname.match(/^\/rooms\/([A-Za-z]{4})\/join$/);
  const leavePath = url.pathname.match(/^\/rooms\/([A-Za-z]{4})\/leave$/);
  const beatPath = url.pathname.match(/^\/rooms\/([A-Za-z]{4})\/heartbeat$/);

  try {
    if (req.method === 'POST' && url.pathname === '/rooms') {
      const body = (await readBody(req)) as { name?: unknown; settings?: unknown };
      send(res, 201, store.create(body.name, body.settings));
      return;
    }
    if (req.method === 'GET' && roomPath) {
      const room = store.get(roomPath[1]);
      if (!room) {
        send(res, 404, { error: 'missing' });
        return;
      }
      send(res, 200, { room });
      return;
    }
    if (req.method === 'POST' && joinPath) {
      const body = (await readBody(req)) as { name?: unknown };
      send(res, 200, store.join(joinPath[1], body.name));
      return;
    }
    if (req.method === 'POST' && leavePath) {
      const body = (await readBody(req)) as { token?: unknown };
      store.leave(leavePath[1], typeof body.token === 'string' ? body.token : '');
      send(res, 204);
      return;
    }
    if (req.method === 'POST' && beatPath) {
      const body = (await readBody(req)) as { token?: unknown };
      const room = store.heartbeat(beatPath[1], typeof body.token === 'string' ? body.token : '');
      if (!room) {
        send(res, 404, { error: 'missing' });
        return;
      }
      send(res, 200, { room });
      return;
    }
    send(res, 404, { error: 'missing' });
  } catch (error) {
    if (error instanceof RoomError) {
      send(res, statusFor(error), { error: error.code });
      return;
    }
    send(res, 400, { error: 'bad-code' });
  }
}

createServer((req, res) => {
  void handle(req, res);
}).listen(port, '0.0.0.0', () => {
  console.log(`rooms listening on http://127.0.0.1:${port}`);
});
