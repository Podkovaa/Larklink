import { execFileSync, spawn } from 'child_process';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'fs';
import path from 'path';
import inquirer from 'inquirer';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ---- CONFIG ----
const REPO_ROOT = path.resolve(__dirname, '../../'); // repo root (two levels up from plugins folder)
const BASE_URL = 'http://localhost:3000';
const STATE_FILE = path.join(__dirname, 'state.json');

/** Load or init persistent state */
function loadState() {
  if (existsSync(STATE_FILE)) {
    return JSON.parse(readFileSync(STATE_FILE, 'utf8'));
  }
  return { clientId: null, orderId: null, steps: {} };
}

function saveState(state) {
  writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf8');
}

/** Helper to run a command synchronously and capture output */
function runCmd(cmd, args, opts = {}) {
  try {
    const out = execFileSync(cmd, args, { cwd: REPO_ROOT, stdio: ['pipe', 'pipe', 'pipe'], encoding: 'utf8', ...opts });
    return { success: true, stdout: out.trim() };
  } catch (e) {
    return { success: false, stdout: e.stdout?.toString() ?? '', stderr: e.stderr?.toString() ?? e.message };
  }
}

/** Simple health check for the API server */
async function checkServer() {
  try {
    const res = await fetch(BASE_URL + '/health');
    return res.ok;
  } catch (e) {
    return false;
  }
}

/** Start API server in background (detached) */
function startServer() {
  const server = spawn('node', ['products/larklink/m1/server.mjs'], {
    cwd: REPO_ROOT,
    detached: true,
    stdio: 'ignore'
  });
  server.unref();
  console.log('🚀 API server started (detached). PID:', server.pid);
}

/** Prompt helper */
async function ask(message, defaultValue = '') {
  const ans = await inquirer.prompt([{ name: 'value', type: 'input', message, default: defaultValue }]);
  return ans.value.trim();
}

/** Main workflow */
async function main() {
  console.log('\n=== Larklink Pilot Plugin ===');
  const state = loadState();

  // 1️⃣ Ensure server is running
  if (!(await checkServer())) {
    console.log('⚠️ API server not reachable.');
    const start = await inquirer.prompt([{ name: 'go', type: 'confirm', message: 'Start API server now?', default: true }]);
    if (start.go) {
      startServer();
      // Wait a few seconds for it to bind
      await new Promise(r => setTimeout(r, 3000));
      if (!(await checkServer())) {
        console.error('❌ Server still not reachable. Abort.');
        process.exit(1);
      }
    } else {
      console.error('🛑 Abort – server required.');
      process.exit(1);
    }
  } else {
    console.log('✅ API server is up.');
  }

  // 2️⃣ Client / profile creation
  if (!state.clientId) {
    const clientId = await ask('🔹 Nhập tên/ID khách (KH) mới', 'client‑demo');
    state.clientId = clientId;
    // copy demo profile & replace placeholder id
    const demoPath = path.join(REPO_ROOT, 'demo', 'profile.json');
    const profile = JSON.parse(readFileSync(demoPath, 'utf8'));
    const timestamp = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14);
    profile.id = `HS-DF-${timestamp}`;
    profile.customer = clientId;
    const outProfilePath = path.join(REPO_ROOT, 'demo', `${clientId}-profile.json`);
    writeFileSync(outProfilePath, JSON.stringify(profile, null, 2), 'utf8');
    console.log(`🗂️  Profile saved to ${outProfilePath}`);
    state.profilePath = outProfilePath;
    saveState(state);
  }

  // Helper to make POST requests (wrapped for brevity)
  async function post(url, body) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${state.clientId}` },
      body: JSON.stringify(body)
    });
    return res.json();
  }

  // 3️⃣ Intake – create order
  if (!state.orderId) {
    console.log('\n--- Step 3️⃣  Intake (tạo đơn DF) ---');
    const profileRaw = readFileSync(state.profilePath, 'utf8');
    const intakeResp = await post(`${BASE_URL}/ops/requests`, JSON.parse(profileRaw));
    state.orderId = intakeResp.requestId;
    console.log('📦 OrderId (requestId):', state.orderId);
    saveState(state);
  }

  // 4️⃣ Sign pilot
  if (!state.signed) {
    console.log('\n--- Step 4️⃣  Sign pilot ---');
    const signBody = {
      orderId: state.orderId,
      signedRef: `SIGNED-${Math.random().toString(36).substring(2, 8)}`,
      connectionRef: `STAGING-${Math.random().toString(36).substring(2, 8)}`,
      opensAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
      expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString()
    };
    await post(`${BASE_URL}/ops/requests/${state.orderId}/pilot/sign`, signBody);
    console.log('✅ Pilot signed.');
    state.signed = true;
    saveState(state);
  }

  // 5️⃣ Ready
  if (!state.ready) {
    console.log('\n--- Step 5️⃣  Ready pilot ---');
    await post(`${BASE_URL}/ops/requests/${state.orderId}/pilot/ready`, { actor: 'Founder', reason: 'Đã lên lịch pilot' });
    console.log('✅ Pilot ready.');
    state.ready = true;
    saveState(state);
  }

  // 6️⃣ Run CLI checks (M0) – four modes
  const evidenceRoot = path.join(REPO_ROOT, 'tmp', 'evidence');
  if (!existsSync(evidenceRoot)) {
    mkdirSync(evidenceRoot, { recursive: true });
  }
  const policyPath = path.join(REPO_ROOT, 'products', 'larklink', 'm0', 'demo-policy.mjs');

  const modes = [
    { name: 'Normal (meets_policy)', env: {}, suffix: '' },
    { name: 'Stale (stale)', env: { FAKE_NOW: new Date(Date.now() + 8000 * 1000).toISOString() }, suffix: '' },
    { name: 'RPC error (system_error)', env: { FAULTY_RPC: '1' }, suffix: '' },
    { name: 'Config mismatch (config_mismatch)', env: {}, suffix: '-bad' }
  ];

  for (const mode of modes) {
    const stepKey = `cli-${mode.name.replace(/\s+/g, '-').toLowerCase()}`;
    if (state.steps[stepKey]) {
      console.log(`✅ CLI ${mode.name} already done (runId ${state.steps[stepKey].runId})`);
      continue;
    }
    console.log(`\n--- CLI check: ${mode.name} ---`);
    // Prepare command args
    const args = ['products/larklink/m0/main.mjs', 'run', evidenceRoot, policyPath];
    // For config mismatch we need a temporary bad policy file
    let actualPolicy = policyPath;
    if (mode.name.includes('Config')) {
      const badPath = path.join(REPO_ROOT, 'tmp', `policy-bad${mode.suffix}.mjs`);
      const badContent = readFileSync(policyPath, 'utf8').replace('decimals: 8', 'decimals: 6');
      writeFileSync(badPath, badContent, 'utf8');
      actualPolicy = badPath;
      args[args.length - 1] = badPath;
    }
    // Set env vars for the child process
    const env = { ...process.env, ...mode.env };
    const result = runCmd('node', args, { env });
    if (result.success) {
      // Extract runId from the evidence JSON (simplify: read the newest folder)
      const runs = require('fs').readdirSync(evidenceRoot).filter(f => f.startsWith('run-')).sort();
      const newest = runs[runs.length - 1];
      const evidence = JSON.parse(readFileSync(path.join(evidenceRoot, newest, 'evidence.json'), 'utf8'));
      console.log(`✅ Completed ${mode.name} – runId: ${evidence.runId}, result: ${evidence.observationResult}`);
      state.steps[stepKey] = { runId: evidence.runId, result: evidence.observationResult };
      saveState(state);
    } else {
      console.error('❌ CLI failed:', result.stderr || result.stdout);
      process.exit(1);
    }
  }

  // 7️⃣ API client (M3) – run same 4 modes automatically
  console.log('\n--- Step 7️⃣  API client checks (M3) ---');
  // Ensure we have an API key first
  if (!state.apiKey) {
    console.log('🔐 Generating staging API key...');
    const keyResp = await post(`${BASE_URL}/key-add-staging`, { profile: JSON.parse(readFileSync(state.profilePath, 'utf8')), orderId: state.orderId, opensAt: new Date(Date.now() + 5 * 60 * 1000).toISOString() });
    state.apiKey = keyResp.token;
    saveState(state);
    console.log('🔑 API key stored in state.');
  }

  // Run the client script (provided in repo as client-demo.mjs). It will perform AC‑23, draft, approve, deliver.
  const clientResult = runCmd('node', ['client-demo.mjs'], { env: { ...process.env, LARKLINK_API_KEY: state.apiKey, LARKLINK_BASE_URL: BASE_URL } });
  if (!clientResult.success) {
    console.error('❌ Client script failed:', clientResult.stderr);
    process.exit(1);
  }
  console.log('✅ Client script completed.');

  // 8️⃣ Claim reward (optional – ask user)
  const claim = await inquirer.prompt([{ name: 'doClaim', type: 'confirm', message: 'Bạn có muốn claim reward ngay bây giờ?', default: true }]);
  if (claim.doClaim) {
    const rewardResp = await fetch(`${BASE_URL}/v1/reward/claim`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${state.apiKey}` },
      body: JSON.stringify({ orderId: state.orderId, reportId: 'report-2', amountUsd: 25, currency: 'USDT' })
    }).then(r => r.json());
    console.log('🏆 Reward claimed! TX:', rewardResp.txId, `Amount: ${rewardResp.amountUsd} ${rewardResp.currency}`);
    state.reward = rewardResp;
    saveState(state);
  }

  console.log('\n=== 🎉 Pilot hoàn tất! ===');
  console.log('State file:', STATE_FILE);
}

await main();
