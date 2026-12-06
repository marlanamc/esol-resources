/**
 * Records both versions of every "Which word?" sentence with ElevenLabs into
 * public/audio/pronunciation-which-word (git-ignored; upload with
 * npm run audio:upload:blob). Dry run by default: prints the clip count and
 * characters so you can check the cost first.
 *
 *   npm run audio:which-word            # dry run, free
 *   npm run audio:which-word -- --apply # record the missing clips (paid)
 *
 * Resumable: a clip is skipped when its text + voice + model + settings match
 * the manifest and the file exists.
 */
import { loadEnvConfig } from '@next/env';
import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { WHICH_WORD_ITEMS, fillTemplate, whichWordAudioPath } from '../../src/data/pronunciation-which-word';

loadEnvConfig(process.cwd());
const apply = process.argv.includes('--apply');
const output = path.resolve('public/audio/pronunciation-which-word');
const voice = process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM';
const model = 'eleven_turbo_v2_5';
// Slightly slower than Number Tower: learners need to hear one vowel or consonant.
const settings = { stability: 0.8, similarity_boost: 0.75, style: 0, use_speaker_boost: true, speed: 0.85 };
const manifestPath = path.join(output, 'elevenlabs-sources.json');
type Entry = { text: string; signature: string; voice: string; model: string };

async function main() {
  const clips: Array<{ file: string; text: string }> = WHICH_WORD_ITEMS.flatMap((item) =>
    ([0, 1] as const).map((i) => ({
      file: path.basename(whichWordAudioPath(item.id, i)),
      text: fillTemplate(item.template, item.words[i].word),
    }))
  );

  let manifest: Record<string, Entry> = {};
  try {
    manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  } catch {
    /* first run */
  }

  const jobs: Array<{ file: string; text: string; signature: string }> = [];
  for (const { file, text } of clips) {
    const signature = createHash('sha256').update(JSON.stringify({ text, voice, model, settings })).digest('hex');
    const ok =
      manifest[file]?.signature === signature &&
      (await stat(path.join(output, file)).then((s) => s.size > 1000).catch(() => false));
    if (!ok) jobs.push({ file, text, signature });
  }

  const characters = jobs.reduce((sum, job) => sum + job.text.length, 0);
  console.log(JSON.stringify({ mode: apply ? 'apply' : 'dry-run', clips: clips.length, toRecord: jobs.length, characters, model }, null, 2));
  if (!apply || jobs.length === 0) return;
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) throw new Error('ELEVENLABS_API_KEY is not configured.');
  await mkdir(output, { recursive: true });

  let done = 0;
  for (const job of jobs) {
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice)}?output_format=mp3_44100_128`,
      {
        method: 'POST',
        headers: { 'xi-api-key': key, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
        body: JSON.stringify({ text: job.text, model_id: model, language_code: 'en', voice_settings: settings }),
        signal: AbortSignal.timeout(60000),
      }
    );
    if (!response.ok) {
      throw new Error(`ElevenLabs returned ${response.status} on "${job.text}"; stopped (no paid retries). ${done} clips saved.`);
    }
    const audio = Buffer.from(await response.arrayBuffer());
    if (audio.length < 1000) throw new Error(`Audio for "${job.text}" looks empty; stopped. ${done} clips saved.`);
    await writeFile(path.join(output, `${job.file}.tmp`), audio);
    await rename(path.join(output, `${job.file}.tmp`), path.join(output, job.file));
    manifest[job.file] = { text: job.text, signature: job.signature, voice, model };
    await writeFile(`${manifestPath}.tmp`, JSON.stringify(manifest, null, 2) + '\n');
    await rename(`${manifestPath}.tmp`, manifestPath);
    done++;
    console.log(`Recorded ${done}/${jobs.length}: ${job.text}`);
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : 'Generation failed');
  process.exitCode = 1;
});
