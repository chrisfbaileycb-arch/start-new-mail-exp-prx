document.addEventListener('DOMContentLoaded', () => {
  initSharedNav('settings'); renderSharedFooter(); checkSystemHealth();
});
async function checkSystemHealth() {
  const badge = document.getElementById('settingsFbBadge');
  const project = document.getElementById('settingsFbProjectId');
  const health = document.getElementById('settingsApiHealth');
  try {
    const response = await fetch('/api/firebase/status');
    if (!response.ok) throw new Error('Storage status request failed.');
    const data = await response.json();
    if (badge) badge.textContent = data.storageConnected ? '● Workspace storage available' : '● Workspace storage unavailable';
    if (project) project.textContent = data.projectId || 'Railway workspace';
    const live = await fetch('/health');
    if (health) health.textContent = live.ok ? 'Server health check passed' : 'Server health check failed';
  } catch {
    if (badge) badge.textContent = 'Storage connection could not be verified';
    if (health) health.textContent = 'Health check unavailable';
  }
}
function updateTrickleRate(value) {
  const display = document.getElementById('trickleRateDisplay');
  if (display) display.textContent = `${value} emails / hour (preference only)`;
  localStorage.setItem('echolink_trickle_rate', value);
}
function saveComplianceSettings() {
  showToast('Browser preference saved. Automatic drip sending is not connected.');
}
async function pingDatabase() {
  const button = document.getElementById('btnPingDb');
  if (button) button.disabled = true;
  const start = performance.now();
  try {
    const response = await fetch('/api/firebase/status');
    const data = await response.json();
    if (!response.ok || !data.storageConnected) throw new Error('Workspace storage could not be verified.');
    showToast(`Workspace storage status verified in ${Math.round(performance.now() - start)}ms.`);
  } catch (error) { showToast(error.message || 'Storage check failed.', false); }
  finally { if (button) button.disabled = false; }
}
