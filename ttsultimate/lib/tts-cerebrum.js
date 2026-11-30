'use strict';

// Publishes a TTS Ultimate node to Cerebrum Ultimate: its state (player,
// speaking/idle/offline, queue) read-only, and a "speak" operation that
// Cerebrum offers to MCP clients only when the user enables Device control.

const { registerCerebrumIntegration } = require('./cerebrumIntegration.js');

const MAX_TEXT_CHARS = 500;

// Text that TTS Ultimate would play as a URL or a stored file instead of speaking it.
function isPlaybackReference(text) {
  const lower = String(text || '').trim().toLowerCase();
  return lower.startsWith('http://') || lower.startsWith('https://') || text.indexOf('OwnFile_') !== -1 || text.indexOf('Hailing_') !== -1;
}

function createTtsCerebrumIntegration({ node, packageName = 'node-red-contrib-tts-ultimate', now = () => Date.now() }) {
  const entityId = `${node.id}/speaker`;
  const name = node.name || 'TTS Ultimate';
  let lastText = '';
  let lastTextAt = '';

  const snapshot = () => {
    const offline = !!(node.msg && node.msg.connectionerror) && node.playertype !== 'noplayer';
    return {
      id: entityId,
      name,
      kind: 'speaker',
      capability: 'announcement',
      state: offline ? 'offline' : node.bBusyPlayingQueue ? 'speaking' : 'idle',
      player: node.playertype || '',
      queue: Array.isArray(node.tempMSGStorage) ? node.tempMSGStorage.length : 0,
      lastText,
      lastTextAt
    };
  };

  const integration = registerCerebrumIntegration({
    adapter: {
      id: 'tts-ultimate',
      title: 'TTS Ultimate',
      packageName,
      kind: 'audio',
      capabilities: ['announcements', 'speakers'],
      access: 'announce-confirmed',
      operations: [
        { id: 'list-entities', description: 'TTS Ultimate speakers: one entry per TTS node with its player (sonos, airplay, googlecast, dlna, noplayer), state (speaking, idle, offline), queue length and the last text announced.' },
        { id: 'read-entity', description: 'Current state of one TTS Ultimate speaker by its exact id.' },
        {
          id: 'speak',
          method: 'speak',
          effect: 'write',
          title: 'Announce a text',
          description: 'Announce a short text aloud on the speakers of this TTS Ultimate node, in the voice and language configured in the node (write the text in that language). Plain text only: URLs and file names are refused.',
          schema: {
            type: 'object',
            additionalProperties: false,
            properties: { text: { type: 'string', minLength: 1, maxLength: MAX_TEXT_CHARS, description: 'Sentence to speak, in the language of the TTS node voice. Plain text, no URLs or file names.' } },
            required: ['text']
          }
        }
      ]
    },
    provider: {
      id: `tts-ultimate:${node.id}`,
      title: name,
      ownerNodeId: node.id,
      isReady: () => !(node.msg && node.msg.connectionerror) || node.playertype === 'noplayer',
      listEntities: async () => [snapshot()],
      getEntity: async (id) => (String(id || '') === entityId ? snapshot() : null),
      speak: async ({ text, authorization } = {}) => {
        if (!authorization || authorization.confirmed !== true || authorization.source !== 'cerebrumUltimate') {
          throw new Error('TTS Ultimate announcements require a confirmed Cerebrum authorization');
        }
        const phrase = String(text || '').replace(/\s+/g, ' ').trim();
        if (!phrase) throw new Error('The text to announce is empty');
        if (phrase.length > MAX_TEXT_CHARS) throw new Error(`The text to announce is longer than ${MAX_TEXT_CHARS} characters`);
        if (isPlaybackReference(phrase)) throw new Error('Only plain text can be announced: URLs and file names are refused');
        if (node.msg && node.msg.connectionerror && node.playertype !== 'noplayer') throw new Error(`${name} is offline: the player is not reachable`);
        lastText = phrase;
        lastTextAt = new Date(now()).toISOString();
        // Through the node's own input, so hailing, priority and queueing behave as for flow messages.
        node.receive({ payload: phrase, topic: 'cerebrum', cerebrum: { source: authorization.channel || 'cerebrum' } });
        return { queued: true, speaker: name };
      }
    }
  });

  // Called whenever the node status changes; identical states are dropped by the helper.
  const refresh = () => {
    const entity = snapshot();
    integration.emit({
      entityId,
      state: entity.state,
      resourceName: name,
      resourceType: 'tts',
      kind: entity.kind,
      capability: entity.capability,
      details: { player: entity.player, queue: entity.queue, lastText: entity.lastText }
    });
  };

  return { refresh, provider: integration.provider, dispose: integration.dispose };
}

module.exports = { createTtsCerebrumIntegration, isPlaybackReference };
