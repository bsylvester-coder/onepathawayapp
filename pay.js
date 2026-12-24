/* One Path Away plans, one place for both plan pages (Bryant, Dec 23, 2026: Stripe for the $47 monthly plan, which renews by itself;
   6 months and Yearly stay on his QuickBooks payment links and are paid once).
   monthly: the Stripe payment link. manage: Stripe's page where a buyer changes their card or cancels. Neither is a secret.
   Both are his real, live Stripe pages (Dec 24): paying there charges real money. So a preview says so and stops at welcome.html?try first, where
   he can practice or open the real page. With monthly empty, the live site keeps the one-time QuickBooks link. */
window.OPA_PAY = { monthly: 'https://buy.stripe.com/8x2dR93pu2lpbgGfRbak000', manage: 'https://billing.stripe.com/p/login/8x2dR93pu2lpbgGfRbak000' };
(function () {
  var P = window.OPA_PAY;
  P.preview = /^deploy-preview-|^localhost$/.test(location.hostname);
  P.renews = !!P.monthly || P.preview;
  P.terms = '$47 is charged today and again every month until you cancel. Cancel any time in My practice, and you keep the month you paid for.';
  P.real = P.preview && P.monthly ? 'Preview only: these plans take real money now. Monthly leads to the real Stripe page, and 6 months and Yearly open the real QuickBooks pages.' : '';
  // the email they typed or signed in with goes along, so they pay with the one they sign in with
  P.email = function (e) { try { if (e) sessionStorage.setItem('opaPayEmail', e); return sessionStorage.getItem('opaPayEmail') || ''; } catch (x) { return e || ''; } };
  P.link = function (base) { var e = P.email(); return base + (e ? (base.indexOf('?') < 0 ? '?' : '&') + 'prefilled_email=' + encodeURIComponent(e) : ''); };
  // a: the Monthly plan's link. Stripe brings the buyer back to welcome.html, so it opens in this tab.
  P.wire = function (a) {
    if (!P.renews) return false;
    var stop = P.preview || !P.monthly;
    a.href = stop ? 'welcome.html?try' : P.monthly; a.removeAttribute('target');
    if (!stop) a.addEventListener('click', function () { a.href = P.link(P.monthly); });
    return true;
  };
})();
