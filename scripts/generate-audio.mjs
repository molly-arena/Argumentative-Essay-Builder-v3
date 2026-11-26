#!/usr/bin/env node
/**
 * generate-audio.mjs
 *
 * One-time script to pre-record all static spoken strings as MP3 files
 * using the Google Cloud Text-to-Speech API.
 *
 * Run with:     node scripts/generate-audio.mjs
 * Dry run:      node scripts/generate-audio.mjs --dry-run
 * Find orphans: node scripts/generate-audio.mjs --clean
 *
 * Reads VITE_GEMINI_API_KEY (or GEMINI_API_KEY) from .env.
 * Writes MP3 files to /public/audio/.
 * Writes the finished AUDIO_ASSETS map to scripts/audio-assets-output.js
 * so you can review it and paste it into services/speechService.ts.
 *
 * Prerequisites:
 *   Enable "Cloud Text-to-Speech API" at console.cloud.google.com/apis/library
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT      = path.resolve(__dirname, '..');
const AUDIO_DIR = path.join(ROOT, 'public', 'audio');
const OUTPUT_JS = path.join(__dirname, 'audio-assets-output.js');

const DRY_RUN = process.argv.includes('--dry-run');
const CLEAN   = process.argv.includes('--clean');

// ─── Read API key from .env ───────────────────────────────────────────────────
function loadEnv() {
    const envPath = path.join(ROOT, '.env');
    if (!fs.existsSync(envPath)) return;
    for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
        const [key, ...rest] = line.split('=');
        if (key && rest.length) process.env[key.trim()] = rest.join('=').trim();
    }
}
loadEnv();
const API_KEY = process.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
if (!API_KEY && !DRY_RUN) {
    console.error('❌  No VITE_GEMINI_API_KEY found in .env. Add your Google Cloud API key and try again.');
    process.exit(1);
}

// ─── Text processing (mirrors speechService.ts processTextForSpeech) ─────────
function processTextForSpeech(text) {
    let t = text.replace(/placeholder_[a-zA-Z0-9~._]*/g, 'blank');
    t = t.replace(/_{2,}/g, ' blank ');
    t = t.replace(/\((pick one:\s*(.+?))\)/gi, (_, _p1, p2) =>
        'pick one: ' + p2.replace(/\//g, ' or '));
    t = t.replace(/➜/g, '');
    t = t.replace(/\[bold\]|\[\/bold\]|\[italic\]|\[\/italic\]/gi, '');
    t = t.replace(/\*\*/g, '');  // strip markdown bold markers
    return t.trim();
}

// ─── Stable filename from text ────────────────────────────────────────────────
function toFilename(text) {
    const slug = text
        .toLowerCase()
        .replace(/\n+/g, ' ')
        .replace(/[^a-z0-9\s]/g, '')
        .trim()
        .replace(/\s+/g, '_')
        .slice(0, 45)
        .replace(/_+$/, '');
    const hash = crypto.createHash('md5').update(text).digest('hex').slice(0, 6);
    return `${slug}_${hash}.mp3`;
}

// ─── Google Cloud Text-to-Speech call (returns MP3 directly) ─────────────────
async function generateAudio(text) {
    const response = await fetch(
        `https://texttospeech.googleapis.com/v1/text:synthesize?key=${API_KEY}`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                input: { text: processTextForSpeech(text) },
                voice: { languageCode: 'en-US', name: 'en-US-Neural2-F' },
                audioConfig: { audioEncoding: 'MP3' },
            }),
        }
    );

    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error?.message || `HTTP ${response.status}`);
    }

    const data = await response.json();
    if (!data.audioContent) throw new Error('No audioContent in response');
    return Buffer.from(data.audioContent, 'base64');
}

// ─── String extractors ────────────────────────────────────────────────────────

function extractFromContentService(src) {
    const strings = new Set();

    // Template literals for instruction/title/prompt — multiline, no ${} expressions
    const tlRx = /(?:instruction|title|prompt):\s*`([\s\S]*?)`(?:\s*[,}])/g;
    let m;
    while ((m = tlRx.exec(src)) !== null) {
        const s = m[1].trim();
        if (s && !s.includes('${')) strings.add(s);
    }

    // Quoted strings for instruction/title/prompt
    const sqRx = /(?:instruction|title|prompt):\s*'((?:[^'\\]|\\.)*)'/g;
    while ((m = sqRx.exec(src)) !== null) {
        const s = m[1].trim();
        if (s) strings.add(s);
    }
    const dqRx = /(?:instruction|title|prompt):\s*"((?:[^"\\]|\\.)*)"/g;
    while ((m = dqRx.exec(src)) !== null) {
        const s = m[1].trim();
        if (s) strings.add(s);
    }

    // revisionQuestions arrays — use double-quote matching since contentService uses "..." for these
    const rvBlockRx = /revisionQuestions:\s*\[([\s\S]*?)\]/g;
    while ((m = rvBlockRx.exec(src)) !== null) {
        const block = m[1];
        const qRx = /"((?:[^"\\]|\\.)*)"/g;
        let qm;
        while ((qm = qRx.exec(block)) !== null) {
            const s = qm[1].trim();
            if (s.length > 4) strings.add(s);
        }
    }

    return [...strings];
}

function extractSpeakCalls(src) {
    const strings = new Set();
    // speak('...') and speak("...")
    const sqRx = /\bspeak\(\s*'((?:[^'\\]|\\.)*)'\s*\)/g;
    const dqRx = /\bspeak\(\s*"((?:[^"\\]|\\.)*)"\s*\)/g;
    // speak(`...`) — only if no template expressions
    const tlRx = /\bspeak\(\s*`([^`$]*)`\s*\)/g;
    let m;
    for (const rx of [sqRx, dqRx, tlRx]) {
        while ((m = rx.exec(src)) !== null) {
            const s = m[1].trim();
            if (s) strings.add(s);
        }
    }
    return [...strings];
}

function extractTextToSpeak(src) {
    const strings = new Set();
    // textToSpeak = '...' or "..."  (skip template literals with ${})
    const sqRx = /textToSpeak\s*=\s*'((?:[^'\\]|\\.)*)'/g;
    const dqRx = /textToSpeak\s*=\s*"((?:[^"\\]|\\.)*)"/g;
    let m;
    for (const rx of [sqRx, dqRx]) {
        while ((m = rx.exec(src)) !== null) {
            const s = m[1].trim();
            if (s) strings.add(s);
        }
    }
    return [...strings];
}

function extractHelpPopup(src) {
    const strings = new Set();
    // question: "..." — read as "question. answer"
    const qRx = /question:\s*"((?:[^"\\]|\\.)*)"/g;
    const aRx = /answer:\s*"((?:[^"\\]|\\.)*)"/g;
    const qs = [], as = [];
    let m;
    while ((m = qRx.exec(src)) !== null) qs.push(m[1]);
    while ((m = aRx.exec(src)) !== null) as.push(m[1]);
    qs.forEach((q, i) => {
        if (as[i]) strings.add(`${q} ${as[i]}`);
        else strings.add(q);
    });
    return [...strings];
}

function extractArgCheckPopup(src) {
    const strings = new Set();
    // title + content read together: "title. content"
    const tRx = /title:\s*"((?:[^"\\]|\\.)*)"/g;
    const cRx = /content:\s*"((?:[^"\\]|\\.)*)"/g;
    const ts = [], cs = [];
    let m;
    while ((m = tRx.exec(src)) !== null) ts.push(m[1]);
    while ((m = cRx.exec(src)) !== null) cs.push(m[1]);
    ts.forEach((t, i) => {
        if (cs[i]) strings.add(`${t}. ${cs[i]}`);
        else strings.add(t);
    });
    return [...strings];
}

function extractStemsAndExamples(src) {
    const strings = new Set();
    let m;

    // stem: "..." or stem: '...'
    const stemDq = /\bstem:\s*"((?:[^"\\]|\\.)*)"/g;
    const stemSq = /\bstem:\s*'((?:[^'\\]|\\.)*)'/g;
    for (const rx of [stemDq, stemSq]) {
        while ((m = rx.exec(src)) !== null) {
            const s = m[1].trim();
            if (s) strings.add(s);
        }
    }

    // pairWithQuote/pairWithQuote2/pairWithQuote3/pairWithThesis/pairWithCounter("usage")
    const singleRx = /\bpairWith(?:Quote[23]?|Thesis|Counter)\(\s*"((?:[^"\\]|\\.)*)"\s*\)/g;
    while ((m = singleRx.exec(src)) !== null) {
        const s = m[1].trim().replace(/\*\*/g, '');
        if (s) strings.add(s);
    }

    // pairWithContext("context", "usage") — extract the second argument (the usage)
    const ctxRx = /\bpairWithContext\(\s*"(?:[^"\\]|\\.)*"\s*,\s*"((?:[^"\\]|\\.)*)"\s*\)/g;
    while ((m = ctxRx.exec(src)) !== null) {
        const s = m[1].trim().replace(/\*\*/g, '');
        if (s) strings.add(s);
    }

    return [...strings];
}

// Revision "How to fix it" tips: every full-sentence string literal in revisionGuidance.ts
function extractRevisionTips(src) {
    const strings = new Set();
    const rx = /'((?:[^'\\\n]|\\.)*)'/g;
    let m;
    while ((m = rx.exec(src)) !== null) {
        const s = m[1].replace(/\\'/g, "'").trim();
        if (s.length > 40 && /[.!?)]$/.test(s)) strings.add(s);
    }
    return [...strings];
}

// ─── Collect all strings ──────────────────────────────────────────────────────
function collectAllStrings() {
    const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

    const allStrings = new Set();
    const add = (arr) => arr.forEach(s => { if (s.trim().length > 2) allStrings.add(s); });

    add(extractFromContentService(read('services/contentService.ts')));
    add(extractStemsAndExamples(read('services/contentService.ts')));
    add(extractRevisionTips(read('services/revisionGuidance.ts')));
    add(extractSpeakCalls(read('App.tsx')));
    add(extractSpeakCalls(read('components/GuidancePanel.tsx')));
    add(extractSpeakCalls(read('components/WelcomeScreen.tsx')));
    add(extractSpeakCalls(read('components/OutlineBuilder.tsx')));
    add(extractSpeakCalls(read('components/DraftHistoryModal.tsx')));
    add(extractSpeakCalls(read('components/OutlineHistoryModal.tsx')));
    add(extractSpeakCalls(read('components/RetrievalPractice.tsx')));
    add(extractTextToSpeak(read('components/WelcomeScreen.tsx')));
    add(extractTextToSpeak(read('components/OutlineBuilder.tsx')));
    add(extractHelpPopup(read('components/HelpPopup.tsx')));
    add(extractArgCheckPopup(read('components/ArgCheckHelpPopup.tsx')));

    // The one dynamic WelcomeScreen string — pre-record all 5 paragraph variants
    const paraVariants = [
        'Paste your introduction below.',
        'Paste your body paragraph 1 below.',
        'Paste your body paragraph 2 below.',
        'Paste your body paragraph 3 below.',
        'Paste your conclusion below.',
    ];
    paraVariants.forEach(s => allStrings.add(s));

    return [...allStrings].sort();
}

// ─── --clean mode: report orphaned files ─────────────────────────────────────
function runClean(allStrings) {
    const expectedFiles = new Set(allStrings.map(toFilename));
    const existingFiles = fs.readdirSync(AUDIO_DIR).filter(f => f.endsWith('.mp3') || f.endsWith('.wav'));
    const orphans = existingFiles.filter(f => !expectedFiles.has(f));

    if (orphans.length === 0) {
        console.log('✅  No orphaned audio files found.');
    } else {
        console.log(`⚠️   Found ${orphans.length} orphaned file(s) in public/audio/ that no longer map to any string:\n`);
        orphans.forEach(f => console.log(`   ${f}`));
        console.log('\nDelete them manually if you no longer need them.');
    }
}

// ─── Main ─────────────────────────────────────────────────────────────────────
async function main() {
    fs.mkdirSync(AUDIO_DIR, { recursive: true });

    const allStrings = collectAllStrings();
    console.log(`📋  Collected ${allStrings.length} unique strings.\n`);

    if (CLEAN) {
        runClean(allStrings);
        return;
    }

    // Determine which strings still need files
    const pending = allStrings.filter(s => {
        const file = path.join(AUDIO_DIR, toFilename(s));
        return !fs.existsSync(file);
    });
    const already = allStrings.length - pending.length;

    console.log(`✅  ${already} already have audio files.`);
    console.log(`🎙️   ${pending.length} need to be generated.\n`);

    if (DRY_RUN) {
        console.log('--- DRY RUN — strings that would be recorded: ---\n');
        pending.forEach((s, i) => console.log(`${i + 1}. [${toFilename(s)}]\n   ${s.slice(0, 80)}${s.length > 80 ? '…' : ''}\n`));
        console.log(`\n(${pending.length} files would be created in public/audio/)`);
        return;
    }

    if (pending.length === 0) {
        console.log('Nothing to do! All strings already have audio files.');
    } else {
        console.log(`Starting generation — this will take ~${Math.ceil(pending.length * 1.5 / 60)} minutes.\n`);

        let done = 0, failed = 0;
        for (const text of pending) {
            const filename = toFilename(text);
            const filePath = path.join(AUDIO_DIR, filename);
            process.stdout.write(`[${done + failed + 1}/${pending.length}] ${filename.slice(0, 50)}… `);
            try {
                const mp3 = await generateAudio(text);
                fs.writeFileSync(filePath, mp3);
                process.stdout.write('✅\n');
                done++;
            } catch (err) {
                process.stdout.write(`❌  ${err.message}\n`);
                failed++;
            }
            // 350ms delay keeps us under Neural2 per-minute rate limits
            await new Promise(r => setTimeout(r, 350));
        }

        console.log(`\n✅  Generated: ${done}   ❌  Failed: ${failed}`);
    }

    // Build AUDIO_ASSETS map from ALL strings that now have files
    const assets = {};
    for (const text of allStrings) {
        const filename = toFilename(text);
        if (fs.existsSync(path.join(AUDIO_DIR, filename))) {
            assets[text] = filename;
        }
    }

    const lines = Object.entries(assets).map(([k, v]) => {
        // JSON.stringify gives a properly escaped double-quoted string safe for any content
        return `  ${JSON.stringify(k)}: '${v}',`;
    });
    const output = `// Auto-generated by scripts/generate-audio.mjs\n// Paste this object into AUDIO_ASSETS in services/speechService.ts\n\nexport const AUDIO_ASSETS = {\n${lines.join('\n')}\n};\n`;

    fs.writeFileSync(OUTPUT_JS, output);
    console.log(`\n📄  AUDIO_ASSETS map written to scripts/audio-assets-output.js`);
    console.log(`    Review it, then paste the object into services/speechService.ts.\n`);
}

main().catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
});
