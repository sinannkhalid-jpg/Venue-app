const fs = require('fs');
const assert = require('assert');
const vm = require('vm');

const html = fs.readFileSync('index.html', 'utf8');
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
assert(scriptMatch, 'index.html should contain an inline script');
const scriptContent = scriptMatch[1];

function makeClassList(initial = []) {
  return {
    classes: new Set(initial),
    add(c) { this.classes.add(c); },
    remove(c) { this.classes.delete(c); },
    toggle(c, force) {
      if (force === undefined) {
        this.classes.has(c) ? this.classes.delete(c) : this.classes.add(c);
      } else if (force) {
        this.classes.add(c);
      } else {
        this.classes.delete(c);
      }
    },
    contains(c) { return this.classes.has(c); }
  };
}

function makeElement(props = {}) {
  return {
    value: '',
    textContent: '',
    innerHTML: '',
    style: {},
    children: [],
    classList: makeClassList(),
    scrollTop: 0,
    scrollHeight: 0,
    offsetWidth: 0,
    setAttribute(name, value) { this[name] = String(value); },
    getAttribute(name) { return this[name] || null; },
    hasAttribute(name) { return Object.prototype.hasOwnProperty.call(this, name); },
    addEventListener() {},
    querySelector() { return makeElement(); },
    ...props
  };
}

function createSandbox() {
  const elements = {};
  const authScreens = [makeElement({ classList: makeClassList(['active']) }), makeElement({ classList: makeClassList(['active']) })];

  const documentMock = {
    getElementById(id) {
      if (!elements[id]) elements[id] = makeElement();
      return elements[id];
    },
    querySelectorAll(selector) {
      if (selector === '.auth-screen') return authScreens;
      return [];
    },
    querySelector() { return null; }
  };

  const sandbox = {
    document: documentMock,
    window: { addEventListener() {} },
    localStorage: {
      store: {},
      setItem(k, v) { this.store[k] = String(v); },
      getItem(k) { return Object.prototype.hasOwnProperty.call(this.store, k) ? this.store[k] : null; },
      removeItem(k) { delete this.store[k]; },
      clear() { this.store = {}; }
    },
    setTimeout,
    clearTimeout,
    console,
    elements,
    authScreens,
    lastToast: null,
    rendered: null,
    setupAppCalled: false,
    navTarget: null
  };

  vm.createContext(sandbox);
  vm.runInContext(scriptContent, sandbox);
  vm.runInContext(`
    showToast = function(msg, type) { lastToast = [msg, type]; };
    setupApp = function() { setupAppCalled = true; };
    renderVenueList = function(id, list) { rendered = { id: id, list: list }; };
    navTo = function(page) { navTarget = page; };
  `, sandbox);
  return sandbox;
}

function test(name, fn) {
  try {
    fn();
    console.log(`✅ ${name}`);
  } catch (err) {
    console.error(`❌ ${name}`);
    console.error(err.stack || err);
    process.exitCode = 1;
  }
}

console.log('Running VenueBook tests...\n');

test('HTML has production SEO title and allows browser zoom', () => {
  assert(html.includes('<title>VenueBook - Book Wedding Halls, Auditoriums & Event Venues Online</title>'));
  assert(!html.includes('user-scalable=no'));
  assert(html.includes('name="description"'));
});

test('CSS custom properties use valid double hyphen syntax', () => {
  assert(!/var\(–/.test(html), 'CSS should not contain var(–...)');
  assert(!/^–[a-z-]+:/m.test(html), 'CSS variable declarations should not start with an en dash');
  assert(!/[‘’]/.test(html), 'CSS/HTML should not contain smart quotes that break CSS');
});


test('UI does not contain emoji characters or emoji numeric entities', () => {
  const emojiCharPattern = /[\u{1F000}-\u{1FAFF}]/u;
  assert(!emojiCharPattern.test(html), 'HTML should not contain emoji characters');
  const numericEntities = [...html.matchAll(/&#(\d+);/g)].map(match => Number(match[1]));
  const emojiEntities = numericEntities.filter(cp => cp >= 0x1F000 || (cp >= 0x2600 && cp <= 0x27BF));
  assert.deepStrictEqual(emojiEntities, []);
});



test('public login has no admin role tab and admin route is configured', () => {
  assert(!html.includes("setRole('admin'"), 'Public login should not expose an admin role tab');
  assert(html.includes('function initAuthMode()'), 'Auth mode initializer should support route-based admin login');
  const vercelConfig = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
  assert(vercelConfig.rewrites.some(rule => rule.source === '/admin' && rule.destination === '/index.html'));
});

test('global back button and redesigned confirmation page are present', () => {
  assert(html.includes('id="global-back"'), 'Global back button should exist');
  assert(html.includes('function goBack()'), 'Back navigation function should exist');
  assert(html.includes('Booking request submitted'), 'Confirmation page should use professional submitted heading');
  assert(html.includes('What happens next'), 'Confirmation page should show next-step guidance');
  assert(html.includes('confirm-next-section'), 'Confirmation page should include next-step section styling');
});




test('home stats cards are removed and featured carousel auto-swipes', () => {
  assert(!html.includes('240+</div>'), 'Home stats venue count card should be removed');
  assert(!html.includes('Avg Rating</div>'), 'Home stats rating card should be removed');
  assert(html.includes('function startCarouselAutoSwipe()'), 'Featured carousel should have auto-swipe helper');
  assert(html.includes('setInterval(function()'), 'Featured carousel auto-swipe should use an interval');
});

test('service provider marketplace flow is implemented', () => {
  assert(html.includes('SERVICE_CATEGORIES'), 'Service categories data should exist');
  assert(html.includes('SERVICE_PROVIDERS'), 'Service provider data should exist');
  assert(html.includes('id="sc-service-list"'), 'Provider list screen should exist');
  assert(html.includes('id="sc-service-detail"'), 'Provider detail/profile screen should exist');
  assert(html.includes('portfolio-strip'), 'Provider portfolio gallery should exist');
  assert(html.includes('selectServicePackage'), 'Package selection handler should exist');
  assert(html.includes('selectedServices'), 'Selected services state should exist');
  assert(html.includes('Event services'), 'Booking confirmation summary should include event services');
  assert(html.includes('id="nt-services"'), 'Bottom nav should expose Services instead of Saved');
  assert(html.includes('id="sc-services"'), 'Standalone services home screen should exist');
  assert(html.includes('id="sc-service-request"'), 'Service-only request screen should exist');
  assert(html.includes('Request Service Only'), 'Provider packages should support service-only requests');
  assert(html.includes('serviceRequests'), 'Service request state should exist');
  assert(html.includes("setRole('provider'"), 'Provider login role should exist');
  assert(html.includes('id="sc-provider"'), 'Service provider dashboard screen should exist');
  assert(html.includes('function renderProviderDashboard'), 'Provider dashboard renderer should exist');
});

test('recommended feature set is implemented', () => {
  assert(html.includes('id="search-sort"'), 'Search sorting control should exist');
  assert(html.includes('function sortVenues'), 'Venue sorting helper should exist');
  assert(html.includes('VENUE_AVAILABILITY'), 'Venue-specific availability data should exist');
  assert(html.includes('function getVenueBookedDays'), 'Availability helper should exist');
  assert(html.includes('bookingTimelineHTML'), 'Booking status timeline should exist');
  assert(html.includes('Decline & Suggest Alternative Date'), 'Owner alternative-date decline action should exist');
  assert(html.includes('admin-venue-queue'), 'Admin venue approval queue should exist');
  assert(html.includes('function handleVenueApproval'), 'Admin venue approval handler should exist');
});


test('enterprise marketplace rebrand and escrow fee are implemented', () => {
  assert(html.includes('Buyer Protection & Escrow Fee (3%)'), 'Checkout should use 3% escrow fee branding');
  assert(!html.includes('Platform Fee (5%)'), 'Old 5% platform fee label should be removed');
  assert(html.includes('Pay Token Advance Now (20%)'), 'Checkout should support token advance payment schedule');
  assert(html.includes('Pay Full Upfront (10% Discount)'), 'Checkout should support full upfront payment option');
  assert(html.includes('Log Offline / Walk-in Booking'), 'Owner dashboard should support offline booking logging');
  assert(html.includes('Financials'), 'Owner dashboard should include financials tab');
  assert(html.includes('Revenue Breakdown'), 'Admin panel should show revenue breakdown');
  assert(html.includes('₹3.8L'), 'Provider dashboard should have high-performing demo revenue');
});

test('doSearch returns all venues for empty query', () => {
  const env = createSandbox();
  env.VENUES = [
    { id: 1, name: 'Venue A', city: 'Kochi' },
    { id: 2, name: 'Venue B', city: 'Mumbai' },
    { id: 3, name: 'Garden Place', city: 'Kochi' }
  ];
  env.doSearch('');
  assert.strictEqual(env.rendered.id, 'search-list');
  assert.strictEqual(env.rendered.list.length, 3);
  assert.strictEqual(env.elements['search-count'].textContent, 'All venues');
});

test('doSearch matches venue name and city case-insensitively', () => {
  const env = createSandbox();
  env.VENUES = [
    { id: 1, name: 'Venue A', city: 'Kochi' },
    { id: 2, name: 'Venue B', city: 'Mumbai' },
    { id: 3, name: 'Garden Place', city: 'Kochi' }
  ];
  env.doSearch('kochi');
  assert.deepStrictEqual(JSON.parse(JSON.stringify(env.rendered.list.map(v => v.id))), [1, 3]);
  assert.strictEqual(env.elements['search-count'].textContent, '2 results for "kochi"');
});

test('hasSaved uses strict ID matching', () => {
  const env = createSandbox();
  env.savedIds = [1, 2, 3];
  assert.strictEqual(env.hasSaved(1), true);
  assert.strictEqual(env.hasSaved('1'), false);
  assert.strictEqual(env.hasSaved(9), false);
});

test('doLogin accepts valid demo credentials and stores session state', () => {
  const env = createSandbox();
  env.elements['l-email'] = makeElement({ value: '  customer@demo.com  ' });
  env.elements['l-pass'] = makeElement({ value: 'demo123' });
  env.elements['auth-login'] = makeElement({ classList: makeClassList(['active']) });
  env.elements['main-app'] = makeElement({ style: { display: 'none' } });
  env.elements['bottom-nav'] = makeElement({ classList: makeClassList() });

  env.doLogin();

  assert.deepStrictEqual(JSON.parse(JSON.stringify(env.currentUser)), {
    email: 'customer@demo.com',
    name: 'Alex Kumar',
    role: 'customer',
    initials: 'AK',
    providerId: null
  });
  assert.strictEqual(JSON.parse(env.localStorage.store.vb_user).email, 'customer@demo.com');
  assert.strictEqual(env.elements['main-app'].style.display, 'block');
  assert.strictEqual(env.elements['bottom-nav'].classList.contains('visible'), true);
  assert.strictEqual(env.setupAppCalled, true);
});

test('doLogin rejects invalid credentials', () => {
  const env = createSandbox();
  env.elements['l-email'] = makeElement({ value: 'customer@demo.com' });
  env.elements['l-pass'] = makeElement({ value: 'wrong' });

  env.doLogin();

  assert.strictEqual(env.currentUser, null);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(env.lastToast)), ['Invalid email or password', 'err']);
});

test('restoreSession restores valid localStorage data and rejects invalid JSON', () => {
  const env = createSandbox();
  env.localStorage.setItem('vb_user', JSON.stringify({ email: 'a@b.com', name: 'Test User', role: 'customer' }));
  env.localStorage.setItem('vb_bookings', JSON.stringify([{ id: 'VB-1' }]));
  env.localStorage.setItem('vb_saved', JSON.stringify([1, 2]));

  assert.strictEqual(env.restoreSession(), true);
  assert.strictEqual(env.currentUser.email, 'a@b.com');
  assert.deepStrictEqual(JSON.parse(JSON.stringify(env.myBookings)), [{ id: 'VB-1' }]);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(env.savedIds)), [1, 2]);

  const bad = createSandbox();
  bad.localStorage.setItem('vb_user', '{invalid json}');
  assert.strictEqual(bad.restoreSession(), false);
});

test('doLogout clears app state and localStorage keys', () => {
  const env = createSandbox();
  env.currentUser = { name: 'Test' };
  env.savedIds = [1];
  env.myBookings = [{ id: 'VB-1' }];
  env.localStorage.setItem('vb_user', '{}');
  env.localStorage.setItem('vb_bookings', '[]');
  env.localStorage.setItem('vb_saved', '[]');
  env.elements['main-app'] = makeElement({ style: { display: 'block' } });
  env.elements['bottom-nav'] = makeElement({ classList: makeClassList(['visible']) });
  env.elements['auth-login'] = makeElement({ classList: makeClassList() });

  env.doLogout();

  assert.strictEqual(env.currentUser, null);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(env.savedIds)), []);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(env.myBookings)), []);
  assert.strictEqual(env.localStorage.getItem('vb_user'), null);
  assert.strictEqual(env.elements['main-app'].style.display, 'none');
  assert.strictEqual(env.elements['bottom-nav'].classList.contains('visible'), false);
  assert.strictEqual(env.elements['auth-login'].classList.contains('active'), true);
});

test('gallery builders render real image URLs and escape labels', () => {
  const env = createSandbox();
  const photos = [
    { label: '<Main Hall>', img: 'https://example.com/hall.jpg' },
    { label: 'Stage', img: 'https://example.com/stage.jpg' }
  ];
  const slides = env.buildGallerySlidesHtml(photos);
  const thumbs = env.buildThumbnailsHtml(photos);

  assert(slides.includes('background-image:url'));
  assert(slides.includes('https://example.com/hall.jpg'));
  assert(slides.includes('&lt;Main Hall&gt;'));
  assert(thumbs.includes('https://example.com/stage.jpg'));
});

process.on('exit', () => {
  if (!process.exitCode) console.log('\nAll tests passed! 🚀');
});
