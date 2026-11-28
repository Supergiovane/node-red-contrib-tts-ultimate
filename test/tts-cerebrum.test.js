'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { CEREBRUM_REGISTRY_KEY, getCerebrumRegistry } = require('../ttsultimate/lib/cerebrumIntegration.js');
const { createTtsCerebrumIntegration, isPlaybackReference } = require('../ttsultimate/lib/tts-cerebrum.js');

const fakeNode = () => {
  const received = [];
  return {
    id: 'tts1',
    name: 'Sonos cucina',
    playertype: 'sonos',
    msg: { connectionerror: false },
    bBusyPlayingQueue: false,
    tempMSGStorage: [],
    received,
    receive (msg) { received.push(msg); }
  };
};

const authorization = { confirmed: true, source: 'cerebrumUltimate', channel: 'mcp' };

test('publishes the speaker state and a write operation to announce', async () => {
  delete globalThis[CEREBRUM_REGISTRY_KEY];
  const node = fakeNode();
  const integration = createTtsCerebrumIntegration({ node, now: () => Date.parse('2026-11-28T10:00:00Z') });
  const registry = getCerebrumRegistry();
  const provider = registry.providers.get('tts-ultimate:tts1');
  const adapter = registry.adapters.get('tts-ultimate');
  assert.equal(adapter.kind, 'audio');
  const speak = adapter.operations.find((operation) => operation.id === 'speak');
  assert.equal(speak.effect, 'write');
  assert.deepEqual(speak.schema.required, ['text']);

  const events = [];
  provider.subscribe((event) => events.push(event));
  integration.refresh();
  node.bBusyPlayingQueue = true;
  integration.refresh();
  integration.refresh();
  node.bBusyPlayingQueue = false;
  node.msg.connectionerror = true;
  integration.refresh();
  assert.deepEqual(events.map((event) => event.state), ['idle', 'speaking', 'offline']);

  await assert.rejects(provider.speak({ text: 'Ciao', authorization }), /offline/);
  node.msg.connectionerror = false;
  assert.deepEqual(await provider.speak({ text: '  La cena   è pronta ', authorization }), { queued: true, speaker: 'Sonos cucina' });
  assert.deepEqual(node.received, [{ payload: 'La cena è pronta', topic: 'cerebrum', cerebrum: { source: 'mcp' } }]);
  const [entity] = await provider.listEntities();
  assert.equal(entity.lastText, 'La cena è pronta');
  assert.equal(entity.lastTextAt, '2026-11-28T10:00:00.000Z');
  assert.equal((await provider.getEntity('tts1/speaker')).state, 'idle');
  assert.equal(await provider.getEntity('other'), null);

  integration.dispose();
  assert.equal(registry.providers.has('tts-ultimate:tts1'), false);
});

test('refuses unauthorized calls, empty or long texts, URLs and file names', async () => {
  delete globalThis[CEREBRUM_REGISTRY_KEY];
  const node = fakeNode();
  const integration = createTtsCerebrumIntegration({ node });
  const { provider } = integration;
  await assert.rejects(provider.speak({ text: 'Ciao' }), /authorization/);
  await assert.rejects(provider.speak({ text: 'Ciao', authorization: { confirmed: false, source: 'cerebrumUltimate' } }), /authorization/);
  await assert.rejects(provider.speak({ text: '   ', authorization }), /empty/);
  await assert.rejects(provider.speak({ text: 'x'.repeat(501), authorization }), /longer/);
  await assert.rejects(provider.speak({ text: 'https://example.com/a.mp3', authorization }), /plain text/);
  await assert.rejects(provider.speak({ text: 'OwnFile_doorbell.mp3', authorization }), /plain text/);
  await assert.rejects(provider.speak({ text: 'Hailing_ComputerCall.mp3', authorization }), /plain text/);
  assert.equal(isPlaybackReference('Il cancello è aperto'), false);
  assert.deepEqual(node.received, []);
  integration.dispose();
});

test('a node without a player is never offline', async () => {
  delete globalThis[CEREBRUM_REGISTRY_KEY];
  const node = { ...fakeNode(), playertype: 'noplayer', msg: { connectionerror: true } };
  const integration = createTtsCerebrumIntegration({ node });
  assert.equal((await integration.provider.listEntities())[0].state, 'idle');
  assert.equal(integration.provider.isReady(), true);
  await integration.provider.speak({ text: 'Test', authorization });
  assert.equal(node.received.length, 1);
  integration.dispose();
});
