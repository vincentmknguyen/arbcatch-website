/* ArbCatch: vanilla JS for the homepage.
   Clock, Recent Captures rotation, the Model a month calculator,
   and the waitlist forms. */

/* Waitlist endpoint: the action URL from a MailerLite embedded form,
   which looks like
   https://assets.mailerlite.com/jsonp/ACCOUNT_ID/forms/FORM_ID/subscribe
   While it holds the placeholder below, both forms render disabled. */
var FORM_ENDPOINT = 'https://assets.mailerlite.com/jsonp/2518522/forms/193398656893716089/subscribe';

/* MailerLite's embedded forms name the email field fields[email]. */
var FORM_EMAIL_FIELD = 'fields[email]';

(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var reducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Nav UTC clock (ticks every second) ---------- */

  var clockEl = $('utc-clock');
  function pad(n) { return String(n).padStart(2, '0'); }
  function tickClock() {
    var d = new Date();
    clockEl.textContent =
      pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()) + ':' + pad(d.getUTCSeconds()) + ' UTC';
  }
  tickClock();
  setInterval(tickClock, 1000);

  /* ---------- Recent Captures rotation ---------- */

  var GAIN = true, INK = false;
  var CAPTURES = [
    {
      market: "Will Abrams attend Swift's wedding?",
      legs: 'COMBINED COST 83.9¢ AT ENTRY',
      score: '87',
      cells: [
        ['PROFIT AFTER FEES', '+13.9% NET', GAIN, 'CAPTURED · FEE-ADJUSTED'],
        ['VOLATILITY', 'HIGH', INK, 'MOVED 11×/DAY'],
        ['RES-MATCH', 'ALIGNED', INK, 'SAME SOURCE, SAME CUTOFF'],
        ['CLOSED IN', '5.5H', INK, 'ENTRY TO SETTLEMENT']
      ]
    },
    {
      market: 'Anthropic IPO before 2027?',
      legs: 'KALSHI / POLYMARKET',
      score: '82',
      cells: [
        ['PROFIT AFTER FEES', '+9.6% NET', GAIN, 'CAPTURED · FEE-ADJUSTED'],
        ['VOLATILITY', 'LOW', INK, 'MOVES 4×/DAY'],
        ['RES-MATCH', 'ALIGNED', INK, 'SAME SOURCE, SAME CUTOFF'],
        ['CLOSED IN', '14.3H', INK, 'ENTRY TO SETTLEMENT']
      ]
    },
    {
      market: 'Next UK Chancellor: Mahmood',
      legs: 'REPEAT PAIRING',
      score: '88',
      cells: [
        ['CLOSED', '33×', INK, 'ON THIS PAIRING'],
        ['VOLATILITY', 'HIGH', INK, 'REPRICES HOURLY'],
        ['RES-MATCH', 'ALIGNED', INK, 'SAME SOURCE, SAME CUTOFF'],
        ['FASTEST', '6 MIN', INK, 'ENTRY TO EXIT']
      ]
    }
  ];

  var capturesEl = $('captures');
  var stampEl = $('capture-stamp');
  var captureIndex = 0;

  function renderCapture(i) {
    var ex = CAPTURES[i];
    $('capture-market').textContent = ex.market;
    $('capture-legs').textContent = ex.legs;
    stampEl.textContent = 'EDGE SCORE ' + ex.score + ' · TAKE';
    ex.cells.forEach(function (cell, n) {
      $('c' + (n + 1) + '-label').textContent = cell[0];
      var valueEl = $('c' + (n + 1) + '-value');
      valueEl.textContent = cell[1];
      valueEl.classList.toggle('is-gain', cell[2]);
      $('c' + (n + 1) + '-sub').textContent = cell[3];
    });
  }

  /* Reduced motion: first capture, final frame, no cycling. */
  if (!reducedMotion) {
    setInterval(function () {
      /* Leave: dim cells and pull the stamp (140ms re-entry delay). */
      capturesEl.classList.add('is-leaving');
      stampEl.classList.add('is-hidden');
      captureIndex = (captureIndex + 1) % CAPTURES.length;
      renderCapture(captureIndex);
      setTimeout(function () {
        /* Enter: cells fade .08 to 1, stamp re-animates on re-display. */
        capturesEl.classList.remove('is-leaving');
        stampEl.classList.remove('is-hidden');
      }, 140);
    }, 6000);
  }

  /* ---------- Model a month calculator ---------- */

  var CYCLES = 730.5 / 33; /* avg close 33h, measured across 337 closes in 14 days */
  var MONTHLY_PRICE = 99;

  var deployedEl = $('calc-deployed');
  var edgeEl = $('calc-edge');
  var bankrollEl = $('calc-bankroll');

  function num(v) {
    var n = parseFloat(v);
    return isFinite(n) ? n : 0;
  }
  function money(v) {
    return '+$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function renderCalc() {
    /* Inputs hold raw strings so users can clear them; math parses with parseFloat || 0. */
    var deployed = num(deployedEl.value);
    var edge = num(edgeEl.value);
    var bankroll = +bankrollEl.value;
    var monthly = bankroll * (deployed / 100) * (edge / 100) * CYCLES;

    $('calc-bankroll-value').textContent = '$' + bankroll.toLocaleString('en-US');
    $('calc-banknote').textContent =
      'AT ' + deployed + '% DEPLOYED, ~$' +
      Math.round(bankroll * deployed / 100).toLocaleString('en-US') +
      ' IS WORKING AT ANY MOMENT';
    $('calc-month1').textContent = money(monthly);
    $('calc-c3').textContent =
      money(bankroll > 0 ? bankroll * (Math.pow(1 + monthly / bankroll, 3) - 1) : 0);
    $('calc-c6').textContent =
      money(bankroll > 0 ? bankroll * (Math.pow(1 + monthly / bankroll, 6) - 1) : 0);
    $('calc-compare').textContent =
      '≈ ' + (monthly / MONTHLY_PRICE).toFixed(1) + '× A $' + MONTHLY_PRICE + '/MO SEAT';
    $('calc-cycles').textContent =
      '≈ ' + Math.round(CYCLES) + ' CYCLES / MONTH AT THE 33H AVG, SCALED BY YOUR DEPLOYED %';
  }

  deployedEl.addEventListener('input', renderCalc);
  edgeEl.addEventListener('input', renderCalc);
  bankrollEl.addEventListener('input', renderCalc);
  renderCalc();

  /* ---------- Waitlist forms ---------- */

  var MSG_SUCCESS = "YOU'RE IN LINE. ONE EMAIL WHEN YOUR SEAT OPENS.";
  var MSG_ERROR = 'SOMETHING BROKE. TRY AGAIN OR EMAIL HELLO@ARBCATCH.AI.';
  var MSG_INVALID = 'ENTER A VALID EMAIL.';
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var endpointSet = typeof FORM_ENDPOINT === 'string' &&
    FORM_ENDPOINT !== '' && FORM_ENDPOINT.indexOf('[PASTE') === -1;

  if (!endpointSet) {
    console.warn(
      'ArbCatch: FORM_ENDPOINT is not set in app.js. ' +
      'Waitlist forms are disabled until the email platform endpoint is pasted in.'
    );
  }

  function setStatus(statusEl, text, kind) {
    statusEl.textContent = text;
    statusEl.classList.remove('is-success', 'is-error');
    if (kind) statusEl.classList.add(kind);
    statusEl.classList.toggle('is-visible', !!text);
  }

  function wireForm(formId, inputId, statusId) {
    var form = $(formId);
    var input = $(inputId);
    var statusEl = $(statusId);
    var button = form.querySelector('button[type="submit"]');

    if (!endpointSet) {
      /* Disabled state: never a silent failure. */
      button.disabled = true;
      input.disabled = true;
      return;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = input.value.trim();
      if (!EMAIL_RE.test(email)) {
        setStatus(statusEl, MSG_INVALID, 'is-error');
        input.focus();
        return;
      }

      /* Loading state. */
      button.disabled = true;
      button.setAttribute('aria-busy', 'true');
      setStatus(statusEl, 'SUBMITTING...', '');

      var body = new URLSearchParams();
      body.append(FORM_EMAIL_FIELD, email);
      /* MailerLite embedded forms expect these two markers. */
      body.append('ml-submit', '1');
      body.append('anticsrf', 'true');

      fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString()
      })
        .then(function (res) {
          /* Opaque responses (no-CORS platforms) count as delivered. */
          if (res.ok || res.type === 'opaque') {
            setStatus(statusEl, MSG_SUCCESS, 'is-success');
            input.value = '';
          } else {
            setStatus(statusEl, MSG_ERROR, 'is-error');
          }
        })
        .catch(function () {
          setStatus(statusEl, MSG_ERROR, 'is-error');
        })
        .then(function () {
          button.disabled = false;
          button.removeAttribute('aria-busy');
        });
    });
  }

  wireForm('hero-form', 'hero-email', 'hero-status');
  wireForm('final-form', 'final-email', 'final-status');
})();
