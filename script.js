// ── SHARED BALANCE STORAGE ──
function getBalance() {
  const b = localStorage.getItem('bybit_balance');
  return b ? parseFloat(b) : 11250;
}
function setBalance(val) {
  localStorage.setItem('bybit_balance', val.toString());
}

// ── SHARED PIN DOT UPDATER ──
function updateDots(prefix, pin, count) {
  for (let i = 1; i <= count; i++) {
    const d = document.getElementById(prefix + i);
    if (!d) continue;
    d.classList.remove('filled', 'shake');
    if (i <= pin.length) d.classList.add('filled');
  }
}

function shakeDots(prefix, count) {
  for (let i = 1; i <= count; i++) {
    const d = document.getElementById(prefix + i);
    if (d) d.classList.add('shake');
  }
  setTimeout(() => {
    for (let i = 1; i <= count; i++) {
      const d = document.getElementById(prefix + i);
      if (d) d.classList.remove('shake');
    }
  }, 600);
}

// ── BALANCE PAGE ──
function loadBalance() {
  const el = document.getElementById('bal-display');
  if (!el) return;
  const b = getBalance();
  el.textContent = '$' + b.toLocaleString('en-US', { minimumFractionDigits: 2 });
}

// ── SETTINGS PAGE ──
function loadAccountId() {
  const el = document.getElementById('acc-id');
  if (!el) return;
  let id = localStorage.getItem('bybit_account_id');
  if (!id) {
    id = Math.floor(1000000000 + Math.random() * 9000000000).toString();
    localStorage.setItem('bybit_account_id', id);
  }
  el.textContent = id;
}

// ── PASSWORD PAGE (Balance PIN: 742896) ──
let balPin = '';
function balEnter(d) {
  if (balPin.length >= 6) return;
  balPin += d;
  updateDots('d', balPin, 6);
  if (balPin.length === 6) setTimeout(balCheck, 200);
}
function balDel() {
  balPin = balPin.slice(0, -1);
  updateDots('d', balPin, 6);
  document.getElementById('error-msg').classList.remove('visible');
}
function balCheck() {
  if (balPin === '742896') {
    window.location.href = 'balance.html';
  } else {
    document.getElementById('error-msg').classList.add('visible');
    shakeDots('d', 6);
    setTimeout(() => { balPin = ''; updateDots('d', balPin, 6); }, 600);
  }
}

// ── TRANSFER PAGE ──
let tPin = '', tAmount = 0;
function goStep2() {
  const id = document.getElementById('recipient-id').value.trim();
  if (!/^\d{10}$/.test(id)) { document.getElementById('id-error').classList.add('visible'); return; }
  document.getElementById('id-error').classList.remove('visible');
  showStep('step-amount');
}
function goStep3() {
  const a = parseFloat(document.getElementById('transfer-amount').value);
  if (!a || a <= 0) { document.getElementById('amt-error').classList.add('visible'); return; }
  document.getElementById('amt-error').classList.remove('visible');
  tAmount = a; tPin = ''; updateDots('p', tPin, 6);
  showStep('step-pin');
}
function tEnter(d) {
  if (tPin.length >= 6) return;
  tPin += d; updateDots('p', tPin, 6);
  if (tPin.length === 6) setTimeout(tCheck, 200);
}
function tDel() {
  tPin = tPin.slice(0, -1); updateDots('p', tPin, 6);
  document.getElementById('pin-error').classList.remove('visible');
}
function tCheck() {
  if (tPin === '742896') {
    const bal = getBalance();
    if (tAmount > bal) { showStep('step-fail'); }
    else {
      setBalance(bal - tAmount);
      document.getElementById('done-msg').textContent =
        'You transferred $' + tAmount.toLocaleString('en-US', { minimumFractionDigits: 2 }) +
        ' to account ' + document.getElementById('recipient-id').value;
      showStep('step-done');
    }
  } else {
    document.getElementById('pin-error').classList.add('visible');
    shakeDots('p', 6);
    setTimeout(() => { tPin = ''; updateDots('p', tPin, 6); }, 600);
  }
}
function showStep(id) {
  ['step-account', 'step-amount', 'step-pin', 'step-done', 'step-fail'].forEach(s => {
    const el = document.getElementById(s); if (el) el.style.display = 'none';
  });
  const el = document.getElementById(id); if (el) el.style.display = 'block';
}

// ── EDIT BALANCE PAGE (Admin PIN: 125896) ──
let ePin = '';
function eEnter(d) {
  if (ePin.length >= 6) return;
  ePin += d; updateDots('d', ePin, 6);
  if (ePin.length === 6) setTimeout(eCheck, 200);
}
function eDel() {
  ePin = ePin.slice(0, -1); updateDots('d', ePin, 6);
  document.getElementById('pin-error').classList.remove('visible');
}
function eCheck() {
  if (ePin === '125896') {
    document.getElementById('step-pin').style.display = 'none';
    document.getElementById('step-edit').style.display = 'block';
    document.getElementById('current-bal').textContent =
      '$' + getBalance().toLocaleString('en-US', { minimumFractionDigits: 2 });
  } else {
    document.getElementById('pin-error').classList.add('visible');
    shakeDots('d', 6);
    setTimeout(() => { ePin = ''; updateDots('d', ePin, 6); }, 600);
  }
}
function saveBalance() {
  const v = parseFloat(document.getElementById('new-bal').value);
  if (isNaN(v) || v < 0) { document.getElementById('edit-error').classList.add('visible'); return; }
  setBalance(v);
  document.getElementById('done-msg').textContent =
    'New balance: $' + v.toLocaleString('en-US', { minimumFractionDigits: 2 });
  document.getElementById('step-edit').style.display = 'none';
  document.getElementById('step-done').style.display = 'block';
}

// ── AUTO INIT ──
window.addEventListener('DOMContentLoaded', () => {
  loadBalance();
  loadAccountId();
});
