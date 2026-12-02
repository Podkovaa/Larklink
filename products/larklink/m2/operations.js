const get = id => document.getElementById(id);
const value = id => get(id).value.trim();
const text = (id, content) => { get(id).textContent = content ?? ''; };
const show = (id, visible) => { get(id).hidden = !visible; };
const labels = {
  new: 'New', ready: 'Ready', processing: 'Processing', review: 'Awaiting review',
  draft: 'Draft', approved: 'Approved', delivered: 'Delivered', closed: 'Closed',
  cancel_pending: 'Cancellation pending', cancelled: 'Cancelled', rejected: 'Rejected',
  meets_policy: 'Meets policy', stale: 'Stale', unreadable: 'Unreadable',
  config_mismatch: 'Configuration mismatch', invalid_data: 'Invalid data',
  queued: 'Queued', started: 'Running', system_error: 'System error',
  passed: 'Passed', needs_action: 'Needs action', not_checked: 'Not checked',
};
const matrixCases = { normal: ['Valid price','meets_policy'], stale: ['Stale','stale'],
  rpc: ['RPC error','unreadable'], configuration: ['Configuration mismatch','config_mismatch'] };
const actions = {
  draft: 'Create draft', refresh: 'Refresh draft', approve: 'Approve report',
  deliver: 'Record delivery', reopen: 'Reopen for revision', close: 'Close request',
  cancel: 'Cancel request', reject: 'Reject request',
};
let token;
let role;
const canOperate = () => role === 'operator' || role === 'founder';
let records = [];
let selected;
let detail;

function notice(message, error = false) {
  get('notice').dataset.error = error;
  text('notice', message);
  show('notice', Boolean(message));
}
async function api(path, data) {
  const headers = { authorization: 'Bearer ' + token };
  const options = { headers };
  if (data !== undefined) {
    headers['content-type'] = 'application/json';
    options.method = 'POST';
    options.body = JSON.stringify(data);
  }
  const response = await fetch(path, options);
  if (!response.ok) throw new Error((await response.json()).error);
  return response;
}
const casePath = id => '/ops/requests/' + encodeURIComponent(id);

function button(label, click) {
  const control = document.createElement('button');
  control.type = 'button';
  control.textContent = label;
  control.addEventListener('click', () => Promise.resolve(click()).catch(error => notice(error.message, true)));
  return control;
}

function cell(row, content) {
  const column = row.insertCell();
  if (content instanceof Node) column.append(content);
  else column.textContent = content ?? '-';
}
function emptyTable(id, columns, message) {
  const column = get(id).insertRow().insertCell();
  column.colSpan = columns;
  column.textContent = message;
}
function list() {
  const filter = value('search').toLowerCase();
  const root = get('requests');
  root.replaceChildren();
  for (const record of records.filter(row => row.id.toLowerCase().includes(filter))) {
    const leaf = document.createElement('li');
    const item = button(record.id, () => openRecord(record.id));
    if (record.id === selected) item.setAttribute('aria-current', 'true');
    const status = document.createElement('small');
    const runLabel = record.runCount === 1 ? 'run' : 'runs';
    status.textContent = `${labels[record.state]} · ${record.runCount} ${runLabel}`;
    item.append(status);
    leaf.append(item);
    root.append(leaf);
  }
}
async function exportReport(id, version, format) {
  const response = await api(casePath(id) + '/reports/' + version + '.' + format);
  const url = URL.createObjectURL(await response.blob());
  try {
    const link = document.createElement('a');
    link.href = url;
    link.download = 'larklink-' + id.replace(/[^a-z0-9_-]/gi, '-') + '-v' + version + '.' + format;
    document.body.append(link);
    link.click();
    link.remove();
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

function configureWorkflow(data) {
  const available = [];
  const state = data.state;
  const latest = data.reports[0];
  if (state === 'review') {
    if (!latest) available.push('draft');
    if (latest?.state === 'draft') available.push('approve', 'refresh');
    if (latest?.state === 'approved') available.push('deliver', 'refresh');
  }
  if (state === 'delivered') {
    available.push('reopen');
    if (data.pilot?.mode !== 'service') available.push('close');
  }
  if (['new', 'ready', 'processing', 'review'].includes(state)) available.push('cancel');
  if (['new', 'ready'].includes(state)) available.push('reject');
  get('action').replaceChildren(...available.map(key => new Option(actions[key], key)));
  show('workflow', canOperate() && available.length > 0);
  deliveryFields();
}
function deliveryFields() {
  const visible = value('action') === 'deliver';
  for (const field of document.querySelectorAll('.delivery')) field.hidden = !visible;
  get('recipient').required = visible;
  get('reference').required = visible;
}
function matrixFields() {
  const checked = value('matrix-status') !== 'not_checked';
  const note = value('matrix-status') !== 'passed';
  for (const field of document.querySelectorAll('.matrix-checked')) field.hidden = !checked;
  for (const id of ['matrix-run','matrix-actual','matrix-artifact']) get(id).required = checked;
  show('matrix-note-wrap', note);
  get('matrix-note').required = note;
  const outcome = matrixCases[value('matrix-code')][1];
  get('matrix-run').replaceChildren(new Option('Select a run', ''), ...detail.runs
    .filter(run => run.outcome === outcome)
    .map(run => new Option(run.runId, run.runId)));
}
function renderPilot(data) {
  const pilot = data.pilot;
  show('pilot-panel', Boolean(pilot));
  show('matrix-panel', Boolean(pilot));
  if (!pilot) return;
  text('pilot-state', pilot.mode === 'sample' ? 'Sample data' : 'Service order');
  text('pilot-summary', pilot.signed_ref ?
    [pilot.order_id, pilot.signed_ref, pilot.opens_at + ' → ' + pilot.expires_at].join(' · ') : 'Awaiting signed order and staging window');
  show('pilot-sign', !pilot.signed_ref && data.state === 'new' && (pilot.mode !== 'service' || role === 'founder'));
  show('pilot-ready', Boolean(pilot.signed_ref) && ['new','review'].includes(data.state));
  show('matrix-form', Boolean(pilot.signed_ref) && data.state === 'review');
  text('matrix-progress', pilot.matrix.length + ' of 4 scenarios recorded');
  get('matrix-rows').replaceChildren();
  for (const [code, [label]] of Object.entries(matrixCases)) {
    const match = pilot.matrix.find(row => row.code === code);
    const row = get('matrix-rows').insertRow();
    for (const value of [label, labels[match?.status ?? 'not_checked'], match?.runId, match?.confirmedBy]) cell(row, value);
  }
  matrixFields();
}
function renderDetails(data) {
  text('case-title', data.id);
  text('case-state', labels[data.state]);
  text('scope', data.intake?.scope);
  show('details', true);
  const exceptionCount = data.runs.filter(run => run.reason).length;
  text('exceptions', `${exceptionCount} ${exceptionCount === 1 ? 'exception' : 'exceptions'}`);
  get('runs').replaceChildren();
  for (const run of data.runs) {
    const row = get('runs').insertRow();
    for (const item of [run.runId, labels[run.outcome ?? run.state], run.reason, run.finishedAt]) cell(row, item);
  }
  if (!data.runs.length) emptyTable('runs', 4, 'No runs yet');
  get('reports').replaceChildren();
  for (const report of data.reports) {
    const row = get('reports').insertRow();
    cell(row, 'v' + report.version);
    cell(row, labels[report.state]);
    const exports = document.createElement('div');
    exports.className = 'exports';
    if (canOperate()) {
      for (const type of ['json', 'pdf']) exports.append(button(type.toUpperCase(), () => exportReport(data.id, report.version, type)));
      if (data.pilot) exports.append(button('AC-23', () => exportReport(data.id, report.version, 'ac23.json')));
    }
    cell(row, exports);
  }
  if (!data.reports.length) emptyTable('reports', 3, 'No reports yet');
  configureWorkflow(data);
  const operator = canOperate();
  const order = data.order;
  renderPilot(data);
  show('finance', operator && !data.pilot);
  show('order-form', operator && !order && !['closed','cancelled','rejected','cancel_pending'].includes(data.state));
  show('receipt-form', operator && Boolean(order && !order.receipt_ref));
  text('order-state', order?.receipt_ref ? 'Reconciled' : order ? 'Awaiting receipt' : '');
  text('receipt-summary', order
    ? [order.id, new Intl.NumberFormat('en').format(order.expected_vnd) + ' VND', order.receipt_ref].filter(Boolean).join(' · ')
    : '');
}
async function openRecord(id) {
  selected = id;
  const response = await api(casePath(id));
  const data = await response.json();
  if (!token || selected !== id) return;
  detail = data;
  list();
  renderDetails(data);
}
async function refresh() {
  records = await (await api('/ops/requests')).json();
  if (!token) return;
  const active = records.find(record => record.id === selected) ?? records[0];
  if (active) await openRecord(active.id);
  else {
    selected = undefined;
    detail = undefined;
    show('details', false);
    text('case-title', 'No requests yet');
    list();
  }
}
function logout() {
  token = role = selected = detail = undefined;
  records = [];
  for (const form of document.forms) form.reset();
  for (const id of ['requests','runs','reports']) get(id).replaceChildren();
  for (const id of ['scope','case-state','role','order-state','receipt-summary']) text(id, '');
  text('case-title', 'Select a request');
  show('workspace', false);
  show('pilot-intake', false);
  show('logout', false);
  show('login', true);
}
function onSubmit(id, handler) {
  get(id).addEventListener('submit', async event => {
    event.preventDefault();
    const submit = event.submitter;
    if (submit) submit.disabled = true;
    try {
      await handler();
    } catch (error) {
      notice(error.message, true);
    } finally {
      if (submit) submit.disabled = false;
    }
  });
}
onSubmit('login', async () => {
  token = value('key');
  get('key').value = '';
  try {
    ({ role } = await (await api('/ops/session')).json());
    show('login', false);
    show('workspace', true);
    show('pilot-intake', canOperate());
    show('logout', true);
    text('role', role === 'founder' ? 'Founder' : canOperate() ? 'Operator' : 'Read-only');
    notice('');
    await refresh();
  } catch (error) {
    logout();
    throw error;
  }
});
onSubmit('workflow', async () => {
  const action = value('action');
  const section = ['close','cancel','reject'].includes(action) ? 'lifecycle' : 'report';
  await api(casePath(detail.id) + '/' + section + '/' + action, {
    actor: value('actor'), reason: value('reason'), revision: detail.revision,
    recipient: value('recipient'), reference: value('reference'),
  });
  get('reason').value = '';
  notice('Changes saved');
  await refresh();
});
onSubmit('order-form', async () => {
  await api(casePath(detail.id) + '/order', {
    orderId: value('order-id'), expectedVnd: Number(value('expected')), actor: value('order-actor'),
  });
  notice('Sample fee recorded');
  await refresh();
});
onSubmit('receipt-form', async () => {
  await api(casePath(detail.id) + '/receipt', {
    orderId: detail.order.id, receiptRef: value('receipt-ref'), amount: Number(value('amount')), actor: value('receipt-actor'),
  });
  notice('Sample receipt reconciled');
  await refresh();
});
onSubmit('pilot-intake-form', async () => {
  const file = get('pilot-profile').files[0];
  if (!file || file.size > 15_000) throw new Error('Choose a staging profile JSON file of up to 15 KB');
  const profile = JSON.parse(await file.text());
  const added = await (await api('/ops/requests', { profile, mode: value('pilot-mode'), actor: value('pilot-intake-actor') })).json();
  selected = added.id;
  get('pilot-intake-form').reset();
  get('pilot-intake').open = false;
  notice('DF request created');
  await refresh();
});
onSubmit('pilot-sign', async () => {
  await api(casePath(detail.id) + '/pilot/sign', {
    revision: detail.revision, orderId: value('pilot-order-id'), signedRef: value('pilot-signed-ref'),
    connectionRef: value('pilot-connection'), opensAt: value('pilot-opens'), expiresAt: value('pilot-expires'),
    actor: value('pilot-sign-actor'),
  });
  notice('Signed order recorded');
  await refresh();
});
onSubmit('pilot-ready', async () => {
  await api(casePath(detail.id) + '/pilot/ready', { revision: detail.revision, actor: value('pilot-ready-actor'),
    reason: value('pilot-ready-reason'), retryOfRunId: value('pilot-retry') });
  get('pilot-retry').value = '';
  notice('Request marked as ready');
  await refresh();
});
onSubmit('matrix-form', async () => {
  await api(casePath(detail.id) + '/pilot/ac23', { revision: detail.revision, code: value('matrix-code'),
    status: value('matrix-status'), actor: value('matrix-actor'), expected: value('matrix-expected'),
    runId: value('matrix-run'), actual: value('matrix-actual'), artifactRef: value('matrix-artifact'),
    origin: value('matrix-origin'), confirmedBy: value('matrix-confirmed'), note: value('matrix-note') });
  notice('AC-23 row saved');
  await refresh();
});
get('matrix-code').addEventListener('change', matrixFields);
get('matrix-status').addEventListener('change', matrixFields);
get('action').addEventListener('change', deliveryFields);
get('search').addEventListener('input', list);
get('reload').addEventListener('click', () => refresh().catch(error => notice(error.message, true)));
get('logout').addEventListener('click', () => { logout(); notice(''); });
