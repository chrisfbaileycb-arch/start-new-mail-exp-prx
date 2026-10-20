(() => {
  const storage = 'echolink-browser-session-keys-v1';
  const providers = ['gemini', 'resend', 'sendgrid'];
  const fields = [...providers, 'model', 'from-email', 'from-name'];
  function read() { try { return JSON.parse(sessionStorage.getItem(storage) || '{}'); } catch { return {}; } }
  const originalFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const url = new URL(input instanceof Request ? input.url : String(input), location.href);
    if (url.origin !== location.origin || !url.pathname.startsWith('/api/')) return originalFetch(input, init);
    const headers = new Headers(init?.headers || (input instanceof Request ? input.headers : undefined));
    const keys = read();
    for (const field of fields) if (keys[field]) headers.set(`x-echo-key-${field}`, keys[field]);
    return originalFetch(input, { ...init, headers, redirect: 'error' });
  };
  document.addEventListener('DOMContentLoaded', () => {
    const notice = document.createElement('div');
    notice.className = 'p-3 text-center text-sm bg-amber-100 border-b border-amber-200';
    notice.textContent = 'Private testing workspace: dashboard figures and library clips are examples. Video generation and full workflow execution are not connected.';
    document.body.prepend(notice);
    if (!location.pathname.includes('settings')) return;
    const panel = document.createElement('section');
    panel.className = 'bg-white border border-brand-border rounded-2xl p-6 mb-6';
    panel.innerHTML = `<h2 class="text-xl font-bold mb-2">Your browser-session connections</h2>
      <p class="text-sm mb-4">Keys stay in this tab’s session storage and pass through the server only for a request. They are never saved in Railway variables or the workspace database. Saving does not validate a key or spend credits.</p>
      <p class="text-sm mb-4">Gemini powers the copilot. Resend and SendGrid support single-email tests with a verified sender. The video generator and full workflow runner are not connected; library clips are previews.</p>
      <form id="browserKeyForm" class="grid gap-4 md:grid-cols-2"></form><p id="browserKeyStatus" role="status" class="mt-3 text-sm"></p>`;
    document.querySelector('main')?.prepend(panel);
    const form = panel.querySelector('form');
    const labels = { gemini: 'Gemini API key', resend: 'Resend API key', sendgrid: 'SendGrid API key', model: 'Gemini model ID', 'from-email': 'Provider-verified sender email', 'from-name': 'Sender display name' };
    const values = read();
    for (const field of fields) {
      const label = document.createElement('label'); label.className = 'text-sm font-semibold'; label.textContent = labels[field];
      const input = document.createElement('input'); input.name = field; input.type = providers.includes(field) ? 'password' : field === 'from-email' ? 'email' : 'text';
      input.autocomplete = 'off'; input.maxLength = 500; input.className = 'block border rounded-lg p-3 mt-1 w-full';
      input.value = values[field] || ''; input.placeholder = field === 'model' ? 'gemini-2.5-flash' : 'Not connected';
      label.append(input); form.append(label);
    }
    const save = document.createElement('button'); save.type = 'submit'; save.textContent = 'Save for this session'; save.className = 'rounded-lg bg-brand-amber text-white p-3 font-bold'; form.append(save);
    const clear = document.createElement('button'); clear.type = 'button'; clear.textContent = 'Disconnect all'; clear.className = 'rounded-lg border p-3 font-bold'; form.append(clear);
    form.addEventListener('submit', event => {
      event.preventDefault(); const keys = {};
      for (const field of fields) keys[field] = form.elements.namedItem(field).value.trim();
      sessionStorage.setItem(storage, JSON.stringify(keys));
      document.getElementById('browserKeyStatus').textContent = 'Saved for this browser session. Connection has not been tested.';
    });
    clear.addEventListener('click', () => {
      sessionStorage.removeItem(storage); for (const field of fields) form.elements.namedItem(field).value = '';
      document.getElementById('browserKeyStatus').textContent = 'All provider keys disconnected.';
    });
  });
})();
