/* One Path Away plans, one place for both plan pages (Bryant, Dec 23, 2026: Stripe for the $47 monthly plan, which renews by itself;
   6 months and Yearly stay on his QuickBooks payment links and are paid once).
   monthly: the Stripe payment link. manage: Stripe's page where a buyer changes their card or cancels. Neither is a secret.
   While monthly is empty, a preview shows a practice step in place of Stripe's page, and the live site keeps the one-time QuickBooks link. */
window.OPA_PAY = { monthly: '', manage: '' };
(function () {
  var P = window.OPA_PAY;
  P.preview = /^deploy-preview-|^localhost$/.test(location.hostname);
  P.renews = !!P.monthly || P.preview;
  P.terms = '$47 is charged today and again every month until you cancel. Cancel any time in My practice, and you keep the month you paid for.';
  // the email they typed or signed in with goes along, so they pay with the one they sign in with
  P.email = function (e) { try { if (e) sessionStorage.setItem('opaPayEmail', e); return sessionStorage.getItem('opaPayEmail') || ''; } catch (x) { return e || ''; } };
  P.link = function (base) { var e = P.email(); return base + (e ? (base.indexOf('?') < 0 ? '?' : '&') + 'prefilled_email=' + encodeURIComponent(e) : ''); };
  // a: the Monthly plan's link. Stripe brings the buyer back to welcome.html, so it opens in this tab.
  P.wire = function (a) {
    if (!P.renews) return false;
    a.href = P.monthly || 'welcome.html?try'; a.removeAttribute('target');
    a.addEventListener('click', function () { if (P.monthly) a.href = P.link(P.monthly); });
    return true;
  };
})();
