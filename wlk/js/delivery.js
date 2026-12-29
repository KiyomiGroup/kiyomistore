// WLK Delivery Zone — handles return from Paystack redirect
// Paystack returns to: delivery.html?order=WLK-XXX&trxref=xxx&reference=xxx

var WLK_WHATSAPP_DEL = '447424985544';
var chosenZone      = null;
var chosenZonePrice = null;
var chosenZoneLabel = null;
var pendingOrder    = null;

var verified = false;

document.addEventListener('DOMContentLoaded', function() {
  var orderId = new URLSearchParams(window.location.search).get('order') || '';

  // Customer details saved before the Paystack redirect
  try { pendingOrder = JSON.parse(sessionStorage.getItem('wlk_pending_order')); } catch(e) {}
  if (pendingOrder && pendingOrder.orderId !== orderId) pendingOrder = null;

  verifyPayment(orderId);
});

function verifyPayment(orderId) {
  var title = document.getElementById('payStatus');
  var btn = document.getElementById('zoneSubmitBtn');
  title.textContent = 'Checking your payment\u2026';

  wlkApi({ action: 'verify', orderId: orderId })
    .then(function(result) {
      if (!result.status) throw new Error(result.error);
      verified = true;
      pendingOrder = pendingOrder || {};
      pendingOrder.cart = result.items;   // what the server says was paid for
      pendingOrder.total = result.total;
      title.textContent = 'Payment confirmed \u2713';
      sessionStorage.setItem('wlk_last_order', orderId);
      WLKCart.clearCart();
      if (chosenZone) enableSubmit();
    })
    .catch(function() {
      title.textContent = 'Payment not confirmed yet';
      btn.disabled = false;
      btn.style.opacity = '1';
      btn.textContent = 'Check payment again';
    });
}

function enableSubmit() {
  var btn = document.getElementById('zoneSubmitBtn');
  btn.disabled = false;
  btn.style.opacity = '1';
  btn.textContent = 'Confirm Zone ' + chosenZone + ' & Send to WhatsApp \u2192';
}

// ─── Zone selection ───────────────────────────────────────────

function selectZone(zone, price, label) {
  chosenZone      = zone;
  chosenZonePrice = price;
  chosenZoneLabel = label;

  ['a','b','c'].forEach(function(z) {
    document.getElementById('zone-' + z).classList.toggle('selected', z.toUpperCase() === zone);
  });

  if (verified) enableSubmit();
}

// ─── Confirm ─────────────────────────────────────────────────

function confirmDelivery() {
  if (!verified) { verifyPayment(new URLSearchParams(window.location.search).get('order') || ''); return; }
  if (!chosenZone) { showToast('Please select a delivery zone'); return; }

  var params  = new URLSearchParams(window.location.search);
  var orderId = params.get('order') || sessionStorage.getItem('wlk_last_order') || 'WLK-ORDER';
  var data    = pendingOrder || {};

  wlkApi({ action: 'delivery', orderId: orderId, zone: 'Zone ' + chosenZone }).catch(function(e) { console.warn(e); });

  var lines = (data.cart || []).map(function(i) {
    return '  \u2022 ' + i.name + ' \xd7' + i.qty + ' = \u20a6' + (i.price * i.qty).toLocaleString();
  }).join('\n');

  var totalFmt = data.total ? '\u20a6' + Number(data.total).toLocaleString() : 'Paid via Paystack';

  var msg = '*WLK ORDER CONFIRMED \u2014 ' + orderId + '*\n\n'
    + '\u2705 Payment received via Paystack\n\n'
    + '*Items:*\n' + (lines || '  (see order ID)') + '\n\n'
    + '*Order Total: ' + totalFmt + '*\n\n'
    + '*Delivery Zone: Zone ' + chosenZone + '*\n'
    + chosenZoneLabel + '\n'
    + 'Estimated fee: ' + chosenZonePrice + '\n\n'
    + '*Customer:*\n'
    + 'Name: ' + (data.name || 'N/A') + '\n'
    + 'Phone: ' + (data.phone || 'N/A') + '\n'
    + 'Address: ' + (data.address || 'N/A') + '\n\n'
    + 'Please confirm dispatch. Thank you \ud83c\udf3f';

  window.open('https://wa.me/' + WLK_WHATSAPP_DEL + '?text=' + encodeURIComponent(msg), '_blank');
  window.location.href = 'success.html?method=paystack&order=' + orderId;
}

// ─── Toast ────────────────────────────────────────────────────

var _toastT;
function showToast(msg) {
  var t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(_toastT);
  _toastT = setTimeout(function() { t.classList.remove('show'); }, 2800);
}
