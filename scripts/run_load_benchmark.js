/**
 * Runner de Carga y Estrés (Load & Spike Test) en Node.js para Entregable 5.2
 * Complementa a scripts/k6_load_test.js ejecutando ráfagas concurrentes de 100 y 250 usuarios.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const HOST = process.env.HOST || '127.0.0.1';
const PORT = process.env.PORT || 3000;

function request(options, body = null) {
  return new Promise((resolve) => {
    const start = process.hrtime.bigint();
    const req = http.request({ host: HOST, port: PORT, ...options }, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        const ms = Number(process.hrtime.bigint() - start) / 1e6;
        resolve({ status: res.statusCode, ms, data });
      });
    });
    req.on('error', () => {
      const ms = Number(process.hrtime.bigint() - start) / 1e6;
      resolve({ status: 0, ms, data: '' });
    });
    req.setTimeout(5000, () => {
      req.destroy();
      const ms = Number(process.hrtime.bigint() - start) / 1e6;
      resolve({ status: 0, ms, data: '' });
    });
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.ceil((p / 100) * sorted.length) - 1;
  return Number(sorted[Math.max(0, Math.min(idx, sorted.length - 1))].toFixed(2));
}

async function runBatch(name, concurrency, token) {
  const endpoints = [
    '/api/v1/health',
    '/api/v1/torneosoftboles?page=1&limit=20',
    '/api/v1/juegos?page=1&limit=10&sortBy=id&order=DESC',
    '/api/v1/reportes/standing-oficial'
  ];

  const batchStart = process.hrtime.bigint();
  const promises = [];
  for (let i = 0; i < concurrency; i++) {
    const ep = endpoints[i % endpoints.length];
    promises.push(
      request({
        path: ep,
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      })
    );
  }

  const results = await Promise.all(promises);
  const totalMs = Number(process.hrtime.bigint() - batchStart) / 1e6;
  const durations = results.map((r) => r.ms).sort((a, b) => a - b);
  const failed = results.filter((r) => r.status !== 200).length;

  return {
    stage: name,
    concurrentRequests: concurrency,
    totalDurationMs: Number(totalMs.toFixed(2)),
    successCount: concurrency - failed,
    failedCount: failed,
    errorRate: Number((failed / concurrency).toFixed(4)),
    p50Ms: percentile(durations, 50),
    p95Ms: percentile(durations, 95),
    p99Ms: percentile(durations, 99),
    maxMs: Number((durations[durations.length - 1] || 0).toFixed(2))
  };
}

async function main() {
  const loginRes = await request(
    {
      path: '/api/v1/auth/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    },
    { email: 'coordinador@softbol.uas.edu.mx', password: 'password' }
  );

  let token = '';
  try {
    token = JSON.parse(loginRes.data).token || '';
  } catch (_) {}

  const sustained = await runBatch('Carga Sostenida (100 VUs)', 100, token);
  const spike = await runBatch('Pico Súbito / Spike Test (250 VUs)', 250, token);

  const summary = {
    timestamp: new Date().toISOString(),
    target: `http://${HOST}:${PORT}`,
    authObtained: Boolean(token),
    thresholds: {
      p95LimitMs: 200,
      maxErrorRate: 0.01
    },
    stages: [sustained, spike],
    passedThresholds:
      sustained.p95Ms < 200 &&
      sustained.errorRate < 0.01 &&
      spike.p95Ms < 200 &&
      spike.errorRate < 0.01
  };

  fs.mkdirSync(path.join(process.cwd(), 'reports'), { recursive: true });
  fs.writeFileSync(
    path.join(process.cwd(), 'reports', 'load_benchmark_summary.json'),
    JSON.stringify(summary, null, 2)
  );

  console.log(JSON.stringify(summary, null, 2));
  if (!summary.passedThresholds) process.exit(1);
}

main();
