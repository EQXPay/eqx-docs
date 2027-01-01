import { test, expect } from '@playwright/test';
import { events as webhookEvents } from '../webhooks/events.json';

test('developer can navigate from the homepage to guides and search', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Stablecoin and local payments in one API' })).toBeVisible();
  await page.getByRole('link', { name: 'Start building', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Make your first API request', exact: true })).toBeVisible();
  await expect(page).toHaveURL(/\/docs\/quickstart$/);
  await expect(page.getByRole('link', { name: 'Request sandbox access' })).toHaveAttribute('href', 'https://eqxpay.io/#contact');
  await page.getByRole('button', { name: /search/i }).first().click();
  await page.getByRole('combobox').fill('idempotency');
  await expect(page.getByRole('dialog')).toContainText(/idempotency/i);
});

for (const [route, alt] of [
  ['/', 'Coral payment path connecting stacked tokens to a settlement tile'],
  ['/docs', 'A central hub connecting two payment routes'],
  ['/docs/guides/send-money', 'Four connected stages of a send'],
  ['/docs/guides/receive-money', 'A payment rail leads through a junction to a collection tray'],
  ['/docs/guides/checkout', 'A payment path passes through a checkout gateway and loops back'],
  ['/docs/operations/webhooks', 'A connector carries an event between two systems with a return path'],
]) {
  test(`the illustration on ${route} loads on mobile and desktop`, async ({ page }) => {
    for (const width of [375, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);
      const image = page.getByRole('img', { name: alt, exact: true });
      await expect(image).toBeVisible();
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((img: HTMLImageElement) =>
        img.complete && img.naturalWidth > 0 && img.getBoundingClientRect().right <= window.innerWidth,
      )).toBeTruthy();
    }
  });
}

test('API reference renders parameters and a copyable request', async ({ page }) => {
  await page.goto('/reference/sends/createquote');
  await expect(page.getByRole('heading', { name: 'Create a quote', exact: true })).toBeVisible();
  await expect(page.locator('main')).toContainText('source_amount');
  await expect(page.locator('main')).toContainText('Authorization');
});

test('the API reference exposes the published version and preserves old endpoint links', async ({ page, request }) => {
  await page.goto('/reference/sends/createquote');
  await expect(page).toHaveURL(/\/reference\/v1\/sends\/createquote$/);
  const version = page.locator('#nd-sidebar').getByRole('combobox', { name: 'API version' });
  await expect(version).toHaveValue('v1');
  await expect(version.getByRole('option')).toHaveText(['v1']);
  await expect(page.getByRole('heading', { name: 'Create a quote', exact: true })).toBeVisible();
  await expect(page.getByLabel('Endpoint address')).toContainText('/v1/api/quotes');
  await expect(page.getByRole('complementary', { name: 'Request and response' }).locator('pre').first())
    .toContainText('https://sandbox.api.eqxpay.io/v1/api/quotes');
  await expect(page.locator('#nd-sidebar').getByRole('link', { name: /List send routes/ })).toHaveAttribute('href', '/reference/v1/sends/getroutes');

  const markdown = await request.get('/markdown/reference/v1/sends/createquote');
  expect(markdown.ok()).toBeTruthy();
  expect(await markdown.text()).toContain('POST /v1/api/quotes');
  const schema = await request.get('/openapi/v1');
  expect(schema.ok()).toBeTruthy();
  expect((await schema.json()).paths['/v1/api/quotes']).toHaveProperty('post');
  expect((await request.get('/reference/v2/sends/createquote')).status()).toBe(404);
});

test('API request examples default to Sandbox and the environment dropdown switches URLs', async ({ page }) => {
  await page.goto('/reference/sends/getroutes');
  const requestPanel = page.getByRole('complementary', { name: 'Request and response' });
  const environment = requestPanel.getByRole('combobox', { name: 'API environment' });
  await expect(environment).toHaveValue('https://sandbox.api.eqxpay.io');
  await expect(requestPanel.locator('pre').first()).toContainText('https://sandbox.api.eqxpay.io/v1/api/routes');

  await environment.selectOption({ label: 'Production' });
  await expect(environment).toBeFocused();
  await expect(requestPanel.locator('pre').first()).toContainText('https://api.eqxpay.io/v1/api/routes');
  await expect(page.getByLabel('Endpoint address')).toContainText('https://api.eqxpay.io/v1/api/routes');
  await expect(requestPanel.getByRole('button', { name: 'Try in Playground' })).toHaveCount(0);

  await environment.selectOption({ label: 'Sandbox' });
  await expect(requestPanel.locator('pre').first()).toContainText('https://sandbox.api.eqxpay.io/v1/api/routes');
  await page.goto('/reference/sends/createquote');
  await expect(requestPanel.locator('pre').first()).toContainText('https://sandbox.api.eqxpay.io/v1/api/quotes');
});

test('the API reference links to the defined environment URLs', async ({ page }) => {
  await page.goto('/reference');
  const console = page.getByRole('complementary', { name: 'Request and response' });
  await console.getByRole('link', { name: 'Production and sandbox URLs' }).click();
  await expect(page).toHaveURL(/\/docs\/operations\/environments$/);
  await expect(page.getByRole('row', { name: 'Production https://api.eqxpay.io' })).toBeVisible();
  await expect(page.getByRole('row', { name: 'Sandbox https://sandbox.api.eqxpay.io' })).toBeVisible();
  await expect(page.locator('main')).toContainText('These hostnames do not resolve in public DNS');
});

test('the request schema toolbar fits a 320px screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/reference/sends/createquote');
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const copy = page.getByRole('button', { name: 'TypeScript', exact: true }).first();
  await expect(copy).toBeVisible();
  expect(await copy.evaluate(button => {
    const panel = button.closest('.overflow-clip')!;
    return panel.getBoundingClientRect().right - button.getBoundingClientRect().right;
  })).toBeGreaterThanOrEqual(3);
});

for (const width of [375, 768, 1024, 1440]) {
  test(`pages remain usable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const url of ['/', '/docs', '/docs/guides/send-money', '/reference']) {
      await page.goto(url);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), url).toBeTruthy();
      await expect(page.locator('h1').first()).toBeVisible();
    }
  });
}

test('unknown pages return a helpful 404', async ({ page }) => {
  const response = await page.goto('/docs/not-a-real-guide');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('link', { name: 'Back to documentation' })).toBeVisible();
});

test('legacy guide links redirect to their canonical destination', async ({ page }) => {
  await page.goto('/concepts/payouts');
  await expect(page).toHaveURL(/\/docs\/guides\/send-money$/);
  await expect(page.getByRole('heading', { name: 'Send money', exact: true })).toBeVisible();
});

test('agents can discover and read both guides and endpoint contracts', async ({ request }) => {
  const index = await request.get('/llms.txt');
  expect(index.ok()).toBeTruthy();
  expect(await index.text()).toContain('Create a quote');
  const markdown = await request.get('/markdown/reference/sends/createquote');
  expect(markdown.ok()).toBeTruthy();
  expect(await markdown.text()).toContain('POST /v1/api/quotes');
  const list = await request.post('/mcp', {
    headers: { Accept: 'application/json, text/event-stream' },
    data: { jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} },
  });
  expect(list.ok()).toBeTruthy();
  expect((await list.json()).result.tools.map((tool: { name: string }) => tool.name).sort()).toEqual(['get_page', 'list_pages', 'search']);
});

test('dashboard and hosted-page endpoints are absent from developer surfaces', async ({ request }) => {
  const internalPaths = [
    '/reference/auth/changepassword',
    '/reference/partners/listmemberships',
    '/reference/deposits/listdeposits',
    '/reference/checkout/getsessionbytoken',
  ];
  const index = await (await request.get('/llms.txt')).text();
  const searchResponse = await request.get('/api/search?query=Change%20password');
  expect(searchResponse.ok()).toBe(true);
  const search = await searchResponse.text();
  for (const path of internalPaths) {
    expect((await request.get(path)).status()).toBe(404);
    expect((await request.get('/markdown' + path)).status()).toBe(404);
    expect(index).not.toContain(path);
    expect(search).not.toContain(path);
  }
  const mcp = await request.post('/mcp', {
    headers: { Accept: 'application/json, text/event-stream' },
    data: { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'get_page', arguments: { path: internalPaths[0] } } },
  });
  expect((await mcp.json()).result.isError).toBe(true);
});

test('the reference links to webhook setup and explains subscription availability', async ({ page, request }) => {
  await page.goto('/reference/sends/getroutes');
  const sidebar = page.locator('#nd-sidebar');
  await expect(sidebar.getByRole('button', { name: 'Webhooks', exact: true })).toHaveAttribute('aria-expanded', 'true');
  for (const [name, method, id] of [
    ['Create Webhook', 'POST', 'create-webhook'],
    ['Update Webhook', 'PUT', 'update-webhook'],
    ['Delete Webhook', 'DELETE', 'delete-webhook'],
    ['List Webhooks', 'GET', 'list-webhooks'],
  ]) {
    await expect(sidebar.getByRole('link', { name: new RegExp(name + '\\s*' + method) }))
      .toHaveAttribute('href', '/reference/webhooks#' + id);
  }
  await sidebar.getByRole('link', { name: /Create Webhook\s*POST/ }).click();
  await expect(page).toHaveURL(/\/reference\/webhooks#create-webhook$/);
  await expect(page.getByRole('heading', { name: 'Webhook API' })).toBeVisible();
  const operations = page.getByRole('table', { name: 'Webhook subscription operations' });
  await expect(operations.getByRole('row')).toHaveCount(5);
  for (const [name, method] of [
    ['Create Webhook', 'POST'],
    ['Update Webhook', 'PUT'],
    ['Delete Webhook', 'DELETE'],
    ['List Webhooks', 'GET'],
  ]) {
    const row = operations.getByRole('row').filter({ hasText: name });
    await expect(row).toContainText(method);
    await expect(row).toContainText('Unavailable');
  }
  await expect(page.getByRole('button', { name: /try out|try in playground/i })).toHaveCount(0);
  await page.locator('main').getByRole('link', { name: 'Webhook setup', exact: true }).click();
  await expect(page).toHaveURL(/\/docs\/operations\/webhooks$/);
  await expect(page.getByRole('heading', { name: 'Set up your webhook URL' })).toBeVisible();
  await expect(page.locator('main')).toContainText('no endpoints to create, update, delete, or list webhook subscriptions');
  await expect(page.locator('main')).toContainText('X-EQX-Signature');
  await expect(page.getByRole('link', { name: 'event catalog', exact: true })).toHaveAttribute('href', '/docs/operations/events');
  const spec = await (await request.get('/openapi.json')).json();
  expect(Object.keys(spec.paths).filter(path => path.includes('/webhooks'))).toEqual([]);
});

test('checkout reference landing lists the developer checkout endpoints', async ({ page }) => {
  await page.goto('/reference/checkout/createsession');
  await expect(page.locator('#nd-sidebar').getByRole('link', { name: 'Checkout overview' }))
    .toHaveAttribute('href', '/reference/checkout');
  await page.goto('/reference/checkout/');
  await expect(page.getByRole('heading', { name: 'Hosted Checkout API' })).toBeVisible();
  const endpoints = page.getByRole('list', { name: 'Checkout endpoints' });
  await expect(endpoints.getByRole('link')).toHaveCount(2);
  await expect(endpoints.getByRole('link', { name: /Create session/ })).toHaveAttribute('href', '/reference/v1/checkout/createsession');
  await expect(endpoints.getByRole('link', { name: /Get session by ID/ })).toHaveAttribute('href', '/reference/v1/checkout/getsessionbyid');
});

test('the webhook event catalog links to every payload reference', async ({ page }) => {
  await page.goto('/docs/operations/events');
  const catalog = page.locator('main');
  for (const event of webhookEvents) {
    const anchor = 'event-' + event.event.replace(/[._]/g, '-');
    await expect(catalog.getByRole('link', { name: event.event, exact: true }))
      .toHaveAttribute('href', '/reference/webhooks#' + anchor);
  }

  await catalog.getByRole('link', { name: 'retail.payout.completed', exact: true }).click();
  await expect(page).toHaveURL(/\/reference\/webhooks#event-retail-payout-completed$/);
  const envelope = page.getByRole('table', { name: 'Webhook delivery envelope' });
  await expect(envelope).toContainText('attempt_number');
  await expect(envelope).toContainText('correlation_id');
  for (const event of webhookEvents) {
    const section = page.getByRole('region', { name: event.event, exact: true });
    await expect(section.getByRole('table')).toBeVisible();
    await expect(section).toContainText(event.status === 'active' ? 'Active' : 'Planned');
    for (const field of event.payload) {
      await expect(section.getByText(field.name, { exact: true })).toBeVisible();
    }
  }
  const completed = page.getByRole('region', { name: 'retail.payout.completed', exact: true });
  const example = JSON.parse((await completed.locator('pre').textContent()) ?? '');
  expect(example.actual_consumed_amount).toBe('100.00');
  const planned = page.getByRole('region', { name: 'deposit.confirmed', exact: true });
  await expect(planned.getByRole('table')).toContainText('confirmations');
  await expect(page.getByRole('button', { name: /try out|try in playground/i })).toHaveCount(0);
});

test('homepage meets automated accessibility checks', async ({ page }) => {
  const { default: AxeBuilder } = await import('@axe-core/playwright');
  await page.goto('/');
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(results.violations.map(violation => ({ id: violation.id, nodes: violation.nodes.map(node => node.target) }))).toEqual([]);
});

test('homepage features link to working guides and show only active webhook events', async ({ page, request }) => {
  await page.goto('/');
  for (const name of ['Send money', 'Receive payments', 'Handle webhooks']) {
    const feature = page.getByRole('region', { name, exact: true });
    await expect(feature.getByRole('img')).toBeVisible();
    await expect(feature.getByRole('link')).toHaveCount(2);
  }
  const links = page.locator('.home-features a, .home-next a');
  await expect(links).toHaveCount(9);
  for (const href of await links.evaluateAll(items => items.map(item => item.getAttribute('href')!))) {
    expect((await request.get(href)).status(), href).toBe(200);
  }
  const active = webhookEvents.filter(event => event.status === 'active').map(event => event.event);
  for (const name of await page.locator('.home-log code').allTextContents()) expect(active).toContain(name);
});

for (const theme of ['light', 'dark']) {
  test(`homepage features fit every width and pass contrast checks in ${theme} mode`, async ({ page }) => {
    const { default: AxeBuilder } = await import('@axe-core/playwright');
    await page.addInitScript(theme => localStorage.setItem('theme', theme), theme);
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(new RegExp(theme));
    for (const width of [320, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const clipped = await page.locator('.home-slip, .home-slip *').evaluateAll(items =>
        items.filter(item => item.scrollWidth > item.clientWidth + 1 && getComputedStyle(item).display !== 'inline').map(item => item.className));
      expect(clipped, `${width}px`).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${width}px`).toBeLessThanOrEqual(width + 1);
    }
    const result = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
    expect(result.violations.map(item => item.nodes.map(node => node.failureSummary))).toEqual([]);
  });
}

test('search shows a spinner only while results load', async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/api/search?*', async route => { await held; await route.continue(); });
  await page.goto('/');
  await page.getByRole('button', { name: 'Search documentation' }).click();
  const dialog = page.getByRole('dialog');
  const spinner = dialog.getByRole('status', { name: 'Searching' });
  await expect(dialog.getByRole('combobox')).toBeVisible();
  await expect(spinner).toHaveCount(0);
  await dialog.getByRole('combobox').fill('idempotency');
  await expect(spinner).toBeVisible();
  await expect(spinner).toHaveCSS('animation-name', 'spin');
  release();
  await expect(dialog).toContainText(/idempotency/i, { timeout: 15_000 });
  await expect(spinner).toHaveCount(0);
});

test('homepage footer links to the Discord community', async ({ page }) => {
  await page.goto('/');
  const link = page.locator('.portal-footer').getByRole('link', { name: 'Discord community' });
  await expect(link).toHaveAttribute('href', 'https://discord.com/invite/kXC5jfWs2');
  await expect(link.locator('svg')).toBeVisible();
});

for (const [theme, red] of [['light', 'rgb(209, 31, 16)'], ['dark', 'rgb(255, 129, 116)']]) {
  test(`text links are brand red and readable in ${theme} mode`, async ({ page }) => {
    const { default: AxeBuilder } = await import('@axe-core/playwright');
    await page.addInitScript(theme => localStorage.setItem('theme', theme), theme);
    await page.goto('/');
    for (const link of await page.locator('.portal-footer-links a').all()) await expect(link).toHaveCSS('color', red);
    await page.goto('/docs');
    for (const name of ['Quickstart', 'Send money', 'API reference']) {
      await expect(page.locator('#nd-page .prose').getByRole('link', { name, exact: true })).toHaveCSS('color', red);
    }
    await expect(page.locator('#nd-page h2 a').first()).not.toHaveCSS('color', red);
    const quickstart = page.locator('#nd-page .prose').getByRole('link', { name: 'Quickstart', exact: true });
    await expect(quickstart).toHaveCSS('text-decoration-line', 'none');
    await quickstart.hover();
    await expect(quickstart).toHaveCSS('text-decoration-line', 'underline');
    await page.mouse.move(0, 0);
    const result = await new AxeBuilder({ page }).include('#nd-page').withRules(['color-contrast']).analyze();
    expect(result.violations.map(item => item.nodes.map(node => node.failureSummary))).toEqual([]);
  });
}

test('monochrome branding loads in dark and light themes', async ({ page }) => {
  await page.goto('/');
  const mark = page.getByRole('link', { name: 'EQX PAY Developers' }).locator('img');
  await expect(mark).toHaveAttribute('src', '/brand/eqx-mono-symbol.png');
  expect(await mark.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBeTruthy();
  await expect(page.getByRole('img', { name: 'EQX Pay', exact: true })).toHaveAttribute('src', '/brand/eqx-mono-wordmark.png');
  await expect(page.locator('link[rel=icon]')).toHaveAttribute('href', '/brand/eqx-mono-symbol.png');
  await expect(page.locator('html')).toHaveClass(/light/);
  await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(248, 250, 252)');
  await expect(page.locator('body')).toHaveCSS('font-family', /Montserrat/);
  await expect(page.getByRole('link', { name: 'Start building', exact: true })).toHaveCSS('background-color', 'rgb(209, 31, 16)');
  await expect(mark).toHaveCSS('filter', 'none');
  await page.getByRole('button', { name: 'Toggle Theme' }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(mark).toHaveCSS('filter', 'invert(1)');
});

test('endpoint reference keeps the request path, schema, and examples in view', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/reference/sends/createquote');
  const details = page.getByRole('region', { name: 'Endpoint details' });
  const examples = page.getByRole('complementary', { name: 'Request and response' });
  await expect(details).toContainText('source_amount');
  await expect(page.getByLabel('Endpoint address')).toContainText('/v1/api/quotes');
  await expect(examples).toContainText('Example Request');
  await expect(examples).toContainText('Example Response');
  await expect(examples.getByRole('link', { name: 'Get sandbox access' })).toHaveAttribute('href', '/docs/quickstart#before-you-begin');
  await expect(examples.getByRole('button', { name: 'Try in Playground' })).toBeVisible();
  expect((await examples.boundingBox())!.x).toBeGreaterThan((await details.boundingBox())!.x);
  await page.setViewportSize({ width: 375, height: 900 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(376);
  expect((await examples.boundingBox())!.y).toBeGreaterThan((await details.boundingBox())!.y);
});

test('the playground opens directly and sends to the selected sandbox only', async ({ page }) => {
  const sandbox = 'https://sandbox.api.eqxpay.io';
  const endpoint = sandbox + '/v1/api/routes';
  const sentKeys: Array<string | undefined> = [];
  await page.route(endpoint, async route => {
    const request = route.request();
    if (request.method() === 'GET') sentKeys.push(request.headers()['x-eqx-api-key']);
    await route.fulfill({
      json: { data: [{ market: 'sandbox-test' }] },
      headers: {
        'access-control-allow-origin': 'http://localhost:3016',
        'access-control-allow-methods': 'GET, OPTIONS',
        'access-control-allow-headers': 'X-EQX-API-Key',
      },
    });
  });
  await page.goto('/reference/sends/getroutes');
  await page.getByRole('button', { name: 'Try in Playground' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(page.getByLabel('Sandbox base URL')).toHaveCount(0);
  expect(sentKeys).toEqual([]);
  await expect(dialog).toContainText(sandbox);
  await dialog.getByLabel('X-EQX-API-Key', { exact: true }).fill('test-key');
  await dialog.getByRole('button', { name: /^Send\b/ }).click();
  await expect(dialog).toContainText('sandbox-test');
  expect(sentKeys).toEqual(['test-key']);

  await page.keyboard.press('Escape');
  await page.getByRole('combobox', { name: 'API environment' }).selectOption({ label: 'Production' });
  await expect(page.getByRole('button', { name: 'Try in Playground' })).toHaveCount(0);
});

test('the primary navigation opens the first endpoint in the sidebar', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Documentation sections' });
  await expect(nav.getByRole('link', { name: 'Home', exact: true })).toHaveAttribute('aria-current', 'page');
  await nav.getByRole('link', { name: 'API reference', exact: true }).click();
  await expect(page).toHaveURL(/\/reference\/v1\/sends\/getroutes$/);
  await expect(page.getByRole('heading', { name: 'List send routes' })).toBeVisible();
  const sidebar = page.locator('#nd-sidebar');
  await expect(sidebar.getByRole('button', { name: 'Auth', exact: true })).toHaveCount(0);
  await expect(sidebar.getByRole('button', { name: /^(Autoconvert|Checkout|Sends)$/ }).first()).toHaveText('Sends');
  await expect(sidebar.locator('a[href^="/reference/"]').first()).toHaveAttribute('href', '/reference/v1/sends/getroutes');
  await expect(nav.getByRole('link', { name: 'API reference' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('banner').getByRole('button', { name: 'Search documentation' })).toBeVisible();
  await page.setViewportSize({ width: 375, height: 900 });
  await expect(nav.getByRole('link', { name: 'Recipes' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(376);
});

test('API reference links to developer authentication on desktop and mobile', async ({ page }) => {
  await page.goto('/reference');
  await page.locator('#nd-sidebar').getByRole('link', { name: 'Authentication', exact: true }).click();
  await expect(page).toHaveURL(/\/docs\/authentication$/);
  await expect(page.getByRole('heading', { name: 'Integrator API key' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Workspace access token' })).toBeVisible();

  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto('/reference/checkout/createsession');
  await page.getByRole('button', { name: 'Open Sidebar', exact: true }).click();
  await expect(page.locator('#nd-sidebar-mobile').getByRole('link', { name: 'Authentication', exact: true }))
    .toHaveAttribute('href', '/docs/authentication');
});

test('nested sidebar entries use smaller type and preserve their labels', async ({ page }) => {
  await page.goto('/docs/guides/send-money');
  const sidebar = page.locator('#nd-sidebar');
  await expect(sidebar.getByRole('link', { name: 'Send money', exact: true })).toHaveCSS('font-size', '13px');
  await expect(sidebar.getByRole('button', { name: 'Guides', exact: true })).toHaveCSS('font-size', '14px');

  await page.goto('/reference/sends/getroutes');
  await expect(sidebar.getByRole('link', { name: 'List send routes GET', exact: true }))
    .toHaveCSS('font-size', '12px');
  await expect(sidebar.getByRole('button', { name: 'Sends', exact: true })).toHaveCSS('font-size', '14px');
  const checkout = sidebar.getByRole('button', { name: 'Checkout', exact: true });
  await expect(async () => {
    await checkout.scrollIntoViewIfNeeded();
    await expect(checkout).toBeInViewport({ ratio: 0.9, timeout: 500 });
  }).toPass({ timeout: 5000 });
  await checkout.click();
  await expect(checkout).toHaveAttribute('aria-expanded', 'true');
  await expect(sidebar.getByRole('link', { name: 'Get session by ID GET', exact: true }))
    .toHaveCSS('font-size', '12px');

  await page.setViewportSize({ width: 375, height: 900 });
  await page.getByRole('button', { name: 'Open Sidebar', exact: true }).click();
  await expect(page.locator('#nd-sidebar-mobile').getByRole('link', { name: 'List send routes GET', exact: true }))
    .toHaveCSS('font-size', '12px');
});

for (const theme of ['light', 'dark']) {
  test(`API reference passes contrast checks in ${theme} mode`, async ({ page }) => {
    const { default: AxeBuilder } = await import('@axe-core/playwright');
    await page.addInitScript(theme => localStorage.setItem('theme', theme), theme);
    for (const url of ['/reference', '/reference/checkout/createsession', '/reference/sends/createquote']) {
      await page.goto(url);
      await expect(page.locator('html')).toHaveClass(new RegExp(theme));
      const result = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
      expect.soft(result.violations.map(item => item.nodes.map(node => node.failureSummary)), url).toEqual([]);
    }
  });

  test(`guides and reference fit narrow screens on initial load in ${theme} mode`, async ({ page }) => {
    await page.addInitScript(theme => localStorage.setItem('theme', theme), theme);
    await page.setViewportSize({ width: 320, height: 900 });
    for (const url of ['/docs/quickstart', '/reference/checkout/createsession', '/reference/sends/createquote']) {
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      const width = () => page.evaluate(() => document.documentElement.scrollWidth);
      expect.soft(await width(), url).toBeLessThanOrEqual(321);
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      expect.soft(await width(), url + ' after fonts load').toBeLessThanOrEqual(321);
      await expect(page.locator('pre').first()).toBeVisible();
      await expect.poll(() => page.locator('pre').evaluateAll(blocks => blocks.some(block => {
        const panel = block.closest<HTMLElement>('.fd-scroll-container');
        if (!panel || panel.getBoundingClientRect().right > innerWidth + 1) return false;

        panel.scrollLeft = 24;
        const scrolled = panel.scrollLeft > 0;
        panel.scrollLeft = 0;
        return scrolled;
      })), { message: `Long code scrolls inside its panel on ${url}` }).toBeTruthy();
      await page.setViewportSize({ width: 375, height: 900 });
      expect.soft(await width(), url + ' after resize').toBeLessThanOrEqual(376);
      await page.setViewportSize({ width: 320, height: 900 });
    }
  });
}

for (const route of ['/docs', '/reference/v1/sends/getroutes']) {
  test(`sidebar resources on ${route} work on desktop and mobile`, async ({ page }) => {
    for (const mobile of [false, true]) {
      await page.setViewportSize({ width: mobile ? 375 : 1440, height: 900 });
      await page.goto(route);
      if (mobile) await page.getByRole('button', { name: 'Open Sidebar', exact: true }).click();
      const sidebar = page.locator(mobile ? '#nd-sidebar-mobile' : '#nd-sidebar');
      for (const [name, href] of [
        ['Documentation', '/docs'],
        ['Status', 'https://status.eqxpay.io'],
        ['Community', 'https://discord.com/invite/kXC5jfWs2'],
      ]) {
        const link = sidebar.getByRole('link', { name, exact: true });
        await expect(link).toBeVisible();
        await expect(link).toHaveAttribute('href', href);
      }
    }
  });
}
