/* One Path Away plans, one place for every page that shows them. Bryant, Dec 24, 2026: all three go through Stripe and renew by themselves,
   $47 every month, $187 every 6 months, $317 every year. (Until then 6 months and Yearly were paid once through QuickBooks; whoever paid that way keeps their time.)
   link: the Stripe payment link. manage: Stripe's page where a buyer changes their card or cancels, the same one for all three. None of these is a secret.
   They are his real, live Stripe pages: paying there charges real money. So a preview says so and stops at welcome.html?try first, where he can
   practice or open the real page. Stripe brings a buyer back to welcome.html?plan=..., and its notice lets them in within seconds. */
window.OPA_PAY = {
  plans: {
    monthly: { name: 'Monthly', price: '$47', every: 'every month', link: 'https://buy.stripe.com/8x2dR93pu2lpbgGfRbak000' },
    '6months': { name: '6 months', price: '$187', every: 'every 6 months', link: 'https://buy.stripe.com/7sY00j5xC7FJ98ycEZak001' },
    yearly: { name: 'Yearly', price: '$317', every: 'every year', link: 'https://buy.stripe.com/5kQbJ13pu4tx70qawRak002' }
  },
  // the welcome questions (start.js). Bryant, Dec 25, 2026: "a personalized quiz ... before they even get into picking a price". 'quiz' = the quiz (start.html), their path,
  // the plans, pay, sign in, play. 'after' = the plans, pay, sign in, answer them, play
  ask: 'quiz',
  manage: 'https://billing.stripe.com/p/login/8x2dR93pu2lpbgGfRbak000'
};
(function () {
  var P = window.OPA_PAY;
  P.preview = /^deploy-preview-|^localhost$/.test(location.hostname);
  P.real = P.preview ? 'Preview only: these plans take real money now. Each one leads to the real Stripe page.' : '';
  P.plan = function (key) { return Object.prototype.hasOwnProperty.call(P.plans, key) ? P.plans[key] : P.plans.monthly; };
  // Stripe adds sales tax from the buyer's billing address (Bryant, Dec 24, 2026), and some places have none, so a page never gives a total
  P.renews = function (key) { var p = P.plan(key); return p.price + ' plus tax ' + p.every; };
  // what is charged, how often, and how to stop it: shown with every plan's button
  P.terms = function (key) { var p = P.plan(key); return p.price + ' plus tax today, then the same ' + p.every + ' until you cancel in My practice.'; };
  // the email they typed or signed in with goes along, so they pay with the one they sign in with
  P.email = function (e) { try { if (e) sessionStorage.setItem('opaPayEmail', e); return sessionStorage.getItem('opaPayEmail') || ''; } catch (x) { return e || ''; } };
  P.link = function (base) { var e = P.email(); return base + (e ? (base.indexOf('?') < 0 ? '?' : '&') + 'prefilled_email=' + encodeURIComponent(e) : ''); };
  // plans.html: a new person takes the quiz first. Not someone who took it, chose to see the prices, or whose plan ended (index.html sets opaAsked), and not a search engine
  P.quiz = function () { try { return P.ask === 'quiz' && !sessionStorage.getItem('opaAsked') && !OPA_START.held() && !/bot|crawl|spider|preview/i.test(navigator.userAgent); } catch (e) { return false; } };
  P.asked = function () { try { sessionStorage.setItem('opaAsked', '1'); } catch (e) {} };
  // every element with data-plan (a link) gets its plan's page; every one with data-terms gets its plan's words. It opens in this tab, since Stripe brings the buyer back.
  P.wire = function (root) {
    root.querySelectorAll('a[data-plan]').forEach(function (a) {
      var key = a.dataset.plan, to = P.plan(key).link;
      a.href = P.preview ? 'welcome.html?try&plan=' + key : to;
      if (!P.preview) a.addEventListener('click', function () { a.href = P.link(to); });
    });
    root.querySelectorAll('[data-terms]').forEach(function (t) { t.textContent = P.terms(t.dataset.terms); });
  };
})();
