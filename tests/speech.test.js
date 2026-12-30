import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitText, clipId, createSpeaker } from '../src/systems/speechCore.js';

const casting = { ratan: { voice: 'troy', rate: 0.9 }, hindi: { browserOnly: true, lang: 'hi-IN' } };

function rig(over = {}) {
  const log = [];
  let time = 0;
  const speaker = createSpeaker({
    casting,
    clips: {},
    loadClip: async (file) => `clip:${file}`,
    synthesize: async (text) => { log.push(['groq', text]); return `live:${text}`; },
    play: async (audio) => { log.push(['play', audio]); },
    browserSpeak: async (text) => { log.push(['browser', text]); return true; },
    halt: () => log.push(['halt']),
    now: () => time,
    ...over,
  });
  return { speaker, log, advance: (ms) => { time += ms; } };
}
const kinds = (log, kind) => log.filter((e) => e[0] === kind);

test('splitText keeps every piece within the limit and loses no words', () => {
  const text = 'First sentence here. ' + 'word '.repeat(80).trim() + '. Last one!';
  const parts = splitText(text, 200);
  assert.ok(parts.every((p) => p.length <= 200));
  assert.equal(parts.join(' '), text);
  assert.deepEqual(splitText('   '), []);
});

test('clipId is stable and depends on voice and text', () => {
  assert.equal(clipId('troy', '', 'a'), clipId('troy', '', 'a'));
  assert.notEqual(clipId('troy', '', 'a'), clipId('austin', '', 'a'));
});

test('a saved clip is used without calling Groq', async () => {
  const { speaker, log } = rig({ clips: { [clipId('troy', '', 'Hello.')]: 'x.m4a' } });
  assert.equal(await speaker.speak('ratan', 'Hello.'), true);
  assert.equal(kinds(log, 'groq').length, 0);
  assert.deepEqual(kinds(log, 'play')[0], ['play', 'clip:x.m4a']);
});

test('after a rate limit it uses the browser voice and stops retrying until the wait ends', async () => {
  let calls = 0;
  const limited = async () => { calls++; throw Object.assign(new Error('429'), { retryAfter: 60 }); };
  const { speaker, log, advance } = rig({ synthesize: limited });
  await speaker.speak('ratan', 'One.');
  await speaker.speak('ratan', 'Two.');
  assert.equal(calls, 1);
  assert.equal(kinds(log, 'browser').length, 2);
  advance(61000);
  await speaker.speak('ratan', 'Three.');
  assert.equal(calls, 2);
});

test('stop() while a line is loading keeps it silent', async () => {
  let release;
  const { speaker, log } = rig({ synthesize: () => new Promise((r) => { release = r; }) });
  const done = speaker.speak('ratan', 'Late reply.');
  speaker.stop();
  release('audio');
  assert.equal(await done, false);
  assert.equal(kinds(log, 'play').length + kinds(log, 'browser').length, 0);
});

test('switched off speaks nothing', async () => {
  const { speaker, log } = rig();
  speaker.setEnabled(false);
  assert.equal(await speaker.speak('ratan', 'Hello.'), false);
  assert.equal(kinds(log, 'groq').length + kinds(log, 'browser').length, 0);
});

test('browser-only roles never call Groq and report a missing voice', async () => {
  const { speaker, log } = rig({ browserSpeak: async () => false });
  assert.equal(await speaker.speak('hindi', 'जो'), false);
  assert.equal(kinds(log, 'groq').length, 0);
});
