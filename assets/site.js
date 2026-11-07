(function () {
  'use strict';

  var menuBtn = document.getElementById('menu-btn');
  var mobileNav = document.getElementById('mobile-nav');
  menuBtn.addEventListener('click', function () {
    var open = menuBtn.getAttribute('aria-expanded') === 'true';
    menuBtn.setAttribute('aria-expanded', String(!open));
    mobileNav.hidden = open;
  });
  mobileNav.addEventListener('click', function (e) {
    if (e.target.closest('a')) {
      menuBtn.setAttribute('aria-expanded', 'false');
      mobileNav.hidden = true;
    }
  });
  document.getElementById('year').textContent = String(new Date().getFullYear());

  var PHONE = '0474903341', EMAIL = 'ricky@eagerroofingnewcastle.com.au';
  var form = document.getElementById('quote-form');
  var ready = document.getElementById('ready');
  var out = document.getElementById('ready-text');
  var smsLink = document.getElementById('ready-sms');
  var mailLink = document.getElementById('ready-mail');
  var copyBtn = document.getElementById('ready-copy');
  var readyTitle = document.getElementById('ready-title');
  var fields = document.getElementById('form-fields');
  var sent = document.getElementById('sent');
  var note = document.getElementById('form-note');
  var submitBtn = document.getElementById('quote-submit');
  var submitLabel = document.getElementById('submit-label');
  var botcheck = document.getElementById('f-botcheck');
  var ENDPOINT = 'https://api.web3forms.com/submit';
  var accessKey = document.getElementById('f-key').value.trim();
  // Until a real Web3Forms key is pasted in, the form prepares a text or email for the customer to send.
  var directSend = accessKey !== '' && accessKey !== 'WEB3FORMS_ACCESS_KEY';

  if (!directSend) {
    submitLabel.textContent = 'Prepare my quote request';
    note.textContent = 'This builds a message you can send to Eager by text or email in one tap.';
  }

  function showFallback(text, title) {
    out.textContent = text;
    smsLink.href = 'sms:' + PHONE + '?&body=' + encodeURIComponent(text);
    mailLink.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Roof quote request') + '&body=' + encodeURIComponent(text);
    readyTitle.textContent = title;
    ready.hidden = false;
    ready.focus();
  }

  function showSent() {
    fields.hidden = true;
    ready.hidden = true;
    sent.hidden = false;
    sent.focus();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = new FormData(form);
    var val = function (k) { return String(data.get(k) || '').trim(); };
    var lines = [
      'Roof quote request',
      'Name: ' + val('name'),
      'Phone: ' + val('phone')
    ];
    if (val('email')) lines.push('Email: ' + val('email'));
    lines.push('Suburb: ' + val('suburb'), 'Roof: ' + val('roof'), 'Job: ' + val('job'));
    if (val('details')) lines.push('Details: ' + val('details'));
    var text = lines.join('\n');

    if (!directSend) {
      showFallback(text, 'Your request is ready to send');
      return;
    }
    if (botcheck.checked) {
      showSent();
      return;
    }

    var payload = {
      access_key: accessKey,
      from_name: 'Eager Roof Restorations website',
      subject: 'New quote request' + (val('suburb') ? ': ' + val('suburb') : ''),
      name: val('name'),
      'Phone': val('phone'),
      'Suburb': val('suburb'),
      'Roof type': val('roof'),
      'Job': val('job')
    };
    if (val('email')) payload.email = val('email');
    if (val('details')) payload['Details'] = val('details');

    submitBtn.disabled = true;
    submitLabel.textContent = 'Sending…';
    ready.hidden = true;

    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (res) {
      if (res.status !== 200) throw new Error('Send failed with status ' + res.status);
      form.reset();
      showSent();
    }).catch(function () {
      showFallback(text, 'That didn’t send. Text or email it to Eager instead.');
    }).then(function () {
      submitBtn.disabled = false;
      submitLabel.textContent = 'Send quote request';
    });
  });

  copyBtn.addEventListener('click', function () {
    function done(msg) {
      copyBtn.textContent = msg;
      setTimeout(function () { copyBtn.textContent = 'Copy text'; }, 2200);
    }
    function selectFallback() {
      var sel = window.getSelection();
      var r = document.createRange();
      r.selectNodeContents(out);
      sel.removeAllRanges();
      sel.addRange(r);
      done('Text selected');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(out.textContent).then(function () { done('Copied'); }, selectFallback);
    } else {
      selectFallback();
    }
  });
})();
