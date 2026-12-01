const get = id => document.getElementById(id);
const value = id => get(id).value.trim();
const text = (id, content) => { get(id).textContent = content ?? ''; };
const show = (id, visible) => { get(id).hidden = !visible; };
const labels = {
  new: 'Mới', ready: 'Sẵn sàng', processing: 'Đang xử lý', review: 'Chờ rà soát',
  draft: 'Bản nháp', approved: 'Đã duyệt', delivered: 'Đã bàn giao', closed: 'Đóng',
  cancel_pending: 'Đang hủy', cancelled: 'Hủy', rejected: 'Từ chối',
  meets_policy: 'Đạt điều kiện', stale: 'Quá hạn', unreadable: 'Không đọc được',
  config_mismatch: 'Sai cấu hình', invalid_data: 'Dữ liệu không hợp lệ',
  queued: 'Đang chờ', started: 'Đang chạy', system_error: 'Lỗi hệ thống',
};
const actions = {
  draft: 'Tạo bản nháp', refresh: 'Tạo bản nháp mới', approve: 'Duyệt báo cáo',
  deliver: 'Ghi bàn giao', reopen: 'Mở lại để sửa', close: 'Đóng hồ sơ',
  cancel: 'Hủy hồ sơ', reject: 'Từ chối hồ sơ',
};
let token;
let role;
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
    status.textContent = labels[record.state] + ' · ' + record.runCount + ' lần chạy';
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
  if (state === 'delivered') available.push('reopen', 'close');
  if (['new', 'ready', 'processing', 'review'].includes(state)) available.push('cancel');
  if (['new', 'ready'].includes(state)) available.push('reject');
  get('action').replaceChildren(...available.map(key => new Option(actions[key], key)));
  show('workflow', role === 'operator' && available.length > 0);
  deliveryFields();
}
function deliveryFields() {
  const visible = value('action') === 'deliver';
  for (const field of document.querySelectorAll('.delivery')) field.hidden = !visible;
  get('recipient').required = visible;
  get('reference').required = visible;
}
function renderDetails(data) {
  text('case-title', data.id);
  text('case-state', labels[data.state]);
  text('scope', data.intake?.scope);
  show('details', true);
  text('exceptions', data.runs.filter(run => run.reason).length + ' ngoại lệ');
  get('runs').replaceChildren();
  for (const run of data.runs) {
    const row = get('runs').insertRow();
    for (const item of [run.runId, labels[run.outcome ?? run.state], run.reason, run.finishedAt]) cell(row, item);
  }
  if (!data.runs.length) emptyTable('runs', 4, 'Chưa có lần chạy');
  get('reports').replaceChildren();
  for (const report of data.reports) {
    const row = get('reports').insertRow();
    cell(row, 'v' + report.version);
    cell(row, labels[report.state]);
    const exports = document.createElement('div');
    exports.className = 'exports';
    if (role === 'operator') {
      for (const type of ['json', 'pdf']) exports.append(button(type.toUpperCase(), () => exportReport(data.id, report.version, type)));
    }
    cell(row, exports);
  }
  if (!data.reports.length) emptyTable('reports', 3, 'Chưa có báo cáo');
  configureWorkflow(data);
  const operator = role === 'operator';
  const order = data.order;
  show('finance', operator);
  show('order-form', operator && !order && !['closed','cancelled','rejected','cancel_pending'].includes(data.state));
  show('receipt-form', operator && Boolean(order && !order.receipt_ref));
  text('order-state', order?.receipt_ref ? 'Đã đối soát' : order ? 'Chờ chứng từ' : '');
  text('receipt-summary', order
    ? [order.id, new Intl.NumberFormat('vi-VN').format(order.expected_vnd) + ' VND', order.receipt_ref].filter(Boolean).join(' · ')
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
    text('case-title', 'Chưa có hồ sơ');
    list();
  }
}
function logout() {
  token = role = selected = detail = undefined;
  records = [];
  for (const form of document.forms) form.reset();
  for (const id of ['requests','runs','reports']) get(id).replaceChildren();
  for (const id of ['scope','case-state','role','order-state','receipt-summary']) text(id, '');
  text('case-title', 'Chọn hồ sơ');
  show('workspace', false);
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
    show('logout', true);
    text('role', role === 'operator' ? 'Vận hành' : 'Chỉ xem');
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
  notice('Đã ghi thay đổi');
  await refresh();
});
onSubmit('order-form', async () => {
  await api(casePath(detail.id) + '/order', {
    orderId: value('order-id'), expectedVnd: Number(value('expected')), actor: value('order-actor'),
  });
  notice('Đã ghi nghĩa vụ phí mẫu');
  await refresh();
});
onSubmit('receipt-form', async () => {
  await api(casePath(detail.id) + '/receipt', {
    orderId: detail.order.id, receiptRef: value('receipt-ref'), amount: Number(value('amount')), actor: value('receipt-actor'),
  });
  notice('Đã đối soát chứng từ mẫu');
  await refresh();
});
get('action').addEventListener('change', deliveryFields);
get('search').addEventListener('input', list);
get('reload').addEventListener('click', () => refresh().catch(error => notice(error.message, true)));
get('logout').addEventListener('click', () => { logout(); notice(''); });
