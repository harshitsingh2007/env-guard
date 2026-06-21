const form = document.getElementById('audit-form');
const envInput = document.getElementById('env-input');
const schemaInput = document.getElementById('schema-input');
const envError = document.getElementById('env-error');
const statusEl = document.getElementById('audit-status');
const findingsBody = document.getElementById('findings-body');

function syncEnvValidity(showError) {
  const valid = envInput.value.trim().length > 0;
  const flagged = !valid && showError;
  envInput.setAttribute('aria-invalid', String(flagged));
  envError.hidden = !flagged;
  envInput.setAttribute('aria-describedby', flagged ? 'env-hint env-error' : 'env-hint');
  return valid;
}

envInput.setAttribute('aria-invalid', 'false');
envInput.addEventListener('blur', () => syncEnvValidity(true));
envInput.addEventListener('input', () => {
  if (envInput.getAttribute('aria-invalid') === 'true') syncEnvValidity(true);
});

function appendFindingRow(check, severity, details) {
  const tr = document.createElement('tr');
  const checkTh = document.createElement('th');
  checkTh.scope = 'row';
  checkTh.textContent = check;
  const sevTd = document.createElement('td');
  sevTd.textContent = severity;
  const detTd = document.createElement('td');
  detTd.textContent = details;
  tr.append(checkTh, sevTd, detTd);
  findingsBody.appendChild(tr);
}

function renderReport(report) {
  findingsBody.replaceChildren();
  for (const w of report.warnings || []) {
    appendFindingRow(`Line ${w.line}`, 'warning', w.message);
  }
  for (const s of report.secrets || []) {
    appendFindingRow(s.key, s.severity, `${s.reason} (${s.preview})`);
  }
  for (const err of report.schemaValidation?.errors || []) {
    appendFindingRow('Schema', 'error', err);
  }
  if (findingsBody.children.length === 0) {
    appendFindingRow('All checks', 'pass', `Validated ${report.keyCount} keys cleanly.`);
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!syncEnvValidity(true)) {
    envInput.focus();
    return;
  }

  let schema = null;
  const rawSchema = schemaInput.value.trim();
  if (rawSchema) {
    try {
      schema = JSON.parse(rawSchema);
    } catch {
      statusEl.textContent = 'Invalid JSON syntax in schema field.';
      schemaInput.focus();
      return;
    }
  }

  const res = await fetch('/api/audit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ envContent: envInput.value, schema }),
  });
  const payload = await res.json();
  if (!res.ok) {
    statusEl.textContent = payload.error || 'Audit failed.';
    return;
  }

  renderReport(payload);
  statusEl.textContent = `Audit complete: ${payload.keyCount} keys inspected.`;
});
