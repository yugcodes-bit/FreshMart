// Toggle password visibility
function togglePassword(fieldId) {
  const input = document.getElementById(fieldId);
  input.type = input.type === 'password' ? 'text' : 'password';
}

// Password strength checker
function checkStrength(password) {
  const fill  = document.getElementById('strengthFill');
  const label = document.getElementById('strengthLabel');
  if (!fill || !label) return;

  let score = 0;
  if (password.length >= 8)              score++;
  if (/[A-Z]/.test(password))            score++;
  if (/[0-9]/.test(password))            score++;
  if (/[^A-Za-z0-9]/.test(password))     score++;

  const levels = [
    { pct: '0%',   color: '',              text: '' },
    { pct: '25%',  color: '#e53e3e',       text: '🔴 Weak' },
    { pct: '50%',  color: '#f6ad55',       text: '🟠 Fair' },
    { pct: '75%',  color: '#f9c74f',       text: '🟡 Good' },
    { pct: '100%', color: '#2d6a4f',       text: '🟢 Strong' },
  ];

  const level = levels[score];
  fill.style.width      = password.length ? level.pct   : '0%';
  fill.style.background = level.color;
  label.textContent     = password.length ? level.text  : '';
}

// Auto-dismiss flash messages after 4 seconds
document.addEventListener('DOMContentLoaded', () => {
  const flashes = document.querySelectorAll('.flash');
  flashes.forEach(f => {
    setTimeout(() => {
      f.style.transition = 'opacity .5s ease';
      f.style.opacity = '0';
      setTimeout(() => f.remove(), 500);
    }, 4000);
  });
});