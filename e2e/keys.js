// Key setup walkthrough: a brand-new user with no keys lands in it after onboarding, follows the free
// Gemini path (a wrong key is caught, a right one saved), adds the USDA key, and reaches Today with the
// AI on. Then the paid Claude path from Settings, where a key with no credit is explained.
// The three services are faked: keys starting "good" (or containing "claude") are accepted.
const { start, sleep } = require('./lib');

(async () => {
  const t = await start({ port: 8818, name: 'keys', withKey: false });
  const { p, BASE } = t;

  await p.evaluateOnNewDocument(() => {
    const real = window.fetch.bind(window);
    window.fetch = async (input, init) => {
      const url = typeof input === 'string' ? input : input.url;
      const h = new Headers(init?.headers || {});
      const json = (body, status) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
      if (url.startsWith('https://generativelanguage.googleapis.com/v1beta/models')) {
        return (h.get('x-goog-api-key') || '').startsWith('good') ? json({ models: [] }, 200) : json({ error: { message: 'API key not valid' } }, 400);
      }
      if (url.startsWith('https://api.anthropic.com/v1/models')) return json({ data: [] }, (h.get('x-api-key') || '').includes('claude') ? 200 : 401);
      if (url.startsWith('https://api.anthropic.com/v1/messages')) {
        return (h.get('x-api-key') || '').startsWith('nocredit')
          ? json({ type: 'error', error: { type: 'invalid_request_error', message: 'Your credit balance is too low to access the Anthropic API.' } }, 400)
          : json({ content: [] }, 200);
      }
      if (url.startsWith('https://api.nal.usda.gov/fdc/v1/foods/search')) return url.includes('api_key=good') ? json({ foods: [] }, 200) : json({}, 403);
      return real(input, init);
    };
  });

  const paste = async (value) => {
    const box = await p.waitForSelector('input[aria-label^="Paste your"]', { timeout: 8000 });
    await box.click({ clickCount: 3 });
    await box.press('Backspace');
    await box.type(value);
  };

  await t.step('new user lands in the walkthrough', async () => {
    // With no key, onboarding ends in the setup guide instead of on Today.
    await t.onboard({ until: 'Turn on the AI' });
    await t.has('Google Gemini');
    await t.shot('01-intro');
    t.ok('new user lands in the walkthrough', 'after onboarding, with no key, the setup guide opens');
  });

  await t.step('free Gemini path', async () => {
    await t.clickText('Google Gemini');
    await t.has('Open Google AI Studio', 8000);
    await t.shot('02-open-studio');
    await t.clickText('Done, next');
    await t.has('Create a key', 8000);
    await t.shot('03-create');
    await t.clickText('Next');
    await t.has('Copy the key', 8000);
    await t.clickText('Next');
    await t.has('Paste your Gemini key', 8000);
    await paste('typo-in-the-key');
    await t.clickText('Check key');
    await t.has('Google didn’t accept that key', 8000);
    await t.shot('04-wrong-key');
    await paste('good-gemini-key');
    await t.clickText('Check key');
    await t.has('Key works', 8000);
    await t.shot('05-key-works');
    t.ok('free Gemini path', 'four short screens; a wrong key is explained, a right one saved');
  });

  await t.step('USDA key + done', async () => {
    await t.clickText('Next');
    await t.has('One more free key?', 8000);
    await t.clickText('Get the free USDA key');
    await t.has('Fill in the USDA form', 8000);
    await t.clickText('Done, next');
    await t.has('Paste your USDA key', 8000);
    await paste('good-usda-key');
    await t.clickText('Check key');
    await t.has('Key works', 8000);
    await t.clickText('Next');
    await t.has('You’re all set', 8000);
    await t.has('Photo scanning with Gemini');
    await t.has('Packaged-food search');
    await t.shot('06-done');
    await t.clickText('Start using MacroSnap');
    await t.has('kcal left', 15000);
    await sleep(800);
    if ((await t.text()).includes('Turn on the AI')) throw new Error('setup card still showing with a working key');
    t.ok('USDA key + done', 'USDA key checked; Today opens with the AI on and no setup card');
  });

  await t.step('Claude path from Settings explains missing credit', async () => {
    await p.goto(BASE + '/settings', { waitUntil: 'domcontentloaded' });
    await t.clickText('Set up AI keys, step by step', 15000);
    await t.has('Turn on the AI', 8000);
    await t.clickText('Claude');
    await t.has('Make a Claude account', 8000);
    await t.clickText('Done, next');
    await t.has('Add a little credit', 8000);
    await t.clickText('Done, next');
    await t.has('Create and copy a key', 8000);
    await t.shot('07-claude-key');
    await t.clickText('Done, next');
    await paste('nocredit-claude-key');
    await t.clickText('Check key');
    await t.has('there’s no credit on the account yet', 8000);
    await t.has('Go back to Billing');
    await t.shot('08-no-credit');
    await paste('good-claude-key');
    await t.clickText('Check key');
    await t.has('Key works', 8000);
    t.ok('Claude path from Settings explains missing credit', 'no-credit key gets a Billing pointer; a funded key is saved');
  });

  await t.finish();
})();
