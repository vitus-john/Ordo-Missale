import crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';

export type RosaryVoiceName = 'Kore' | 'Charon' | 'Zephyr' | 'Puck' | 'Fenrir';

const ALLOWED_VOICES: ReadonlyArray<RosaryVoiceName> = [
  'Kore',
  'Charon',
  'Zephyr',
  'Puck',
  'Fenrir',
];

const MAX_CACHE_ENTRIES = 120;
const audioCache = new Map<string, Buffer>();
const inFlightRequests = new Map<string, Promise<Buffer>>();

let cachedClient: GoogleGenAI | null = null;
let cachedApiKey: string | undefined;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw Object.assign(
      new Error(
        'GEMINI_API_KEY is not configured. Add it in Settings > Secrets to enable human-voice Rosary narration.'
      ),
      { statusCode: 503 }
    );
  }
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    cachedApiKey = apiKey;
  }
  return cachedClient;
}

export function normalizeRosaryVoice(input: unknown): RosaryVoiceName {
  if (
    typeof input === 'string' &&
    ALLOWED_VOICES.includes(input as RosaryVoiceName)
  ) {
    return input as RosaryVoiceName;
  }
  return 'Kore';
}

function getCacheKey(voiceName: RosaryVoiceName, text: string): string {
  return crypto
    .createHash('sha256')
    .update(`${voiceName}::${text}`)
    .digest('hex');
}

function setCachedBuffer(key: string, buffer: Buffer): void {
  if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey) {
      audioCache.delete(oldestKey);
    }
  }
  audioCache.set(key, buffer);
}

async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

function extractStatusCode(error: unknown): number {
  if (error && typeof error === 'object') {
    const maybe = error as { status?: number; statusCode?: number; code?: number };
    if (typeof maybe.statusCode === 'number') return maybe.statusCode;
    if (typeof maybe.status === 'number') return maybe.status;
    if (typeof maybe.code === 'number' && maybe.code >= 400 && maybe.code < 600) {
      return maybe.code;
    }
  }
  return 500;
}

const PRAYER_STYLE =
  'Warm, reverent, natural human Catholic prayer leader speaking calmly and clearly with gentle contemplative pauses';

async function generateWavViaV1Beta(
  ai: GoogleGenAI,
  text: string,
  voiceName: RosaryVoiceName
): Promise<Buffer> {
  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text,
          annotations: [
            {
              type: 'speech_metadata',
              style: PRAYER_STYLE,
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: 'en-US',
            voice: voiceName,
          },
        ],
      },
      store: false,
    });

    const base64Audio = interaction.output_audio?.data;
    if (base64Audio) {
      return Buffer.from(base64Audio, 'base64');
    }
    throw new Error('Gemini Interactions TTS returned an empty audio response.');
  } catch (err) {
    if (extractStatusCode(err) !== 404) {
      throw err;
    }
  }

  // Fallback to v1beta generateContent when Interactions endpoint does not expose the TTS model
  const response = await ai.models.generateContent({
    model: 'gemini-3.8-flash-lite-tts',
    contents: [
      {
        role: 'user',
        parts: [
          {
            text,
            speechMetadata: {
              style: PRAYER_STYLE,
            },
          },
        ],
      },
    ],
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName },
        },
      },
    },
  });

  const base64Audio =
    response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) {
    throw new Error('Gemini TTS returned an empty audio response.');
  }

  return Buffer.from(base64Audio, 'base64');
}

export async function synthesizeRosarySpeechWav(
  rawText: string,
  voiceInput: unknown
): Promise<{ wavBuffer: Buffer; cacheHit: boolean; voiceName: RosaryVoiceName }> {
  const text = rawText.trim();
  if (!text) {
    throw Object.assign(new Error('Narration text cannot be empty.'), {
      statusCode: 400,
    });
  }
  if (text.length > 2600) {
    throw Object.assign(
      new Error('Narration text exceeds maximum prayer segment length.'),
      { statusCode: 400 }
    );
  }

  const voiceName = normalizeRosaryVoice(voiceInput);
  const key = getCacheKey(voiceName, text);

  const cached = audioCache.get(key);
  if (cached) {
    audioCache.delete(key);
    audioCache.set(key, cached);
    return { wavBuffer: cached, cacheHit: true, voiceName };
  }

  const existingPromise = inFlightRequests.get(key);
  if (existingPromise) {
    const wavBuffer = await existingPromise;
    return { wavBuffer, cacheHit: true, voiceName };
  }

  const workPromise = (async () => {
    const ai = getGeminiClient();
    const maxAttempts = 3;
    let lastError: unknown;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const wavBuffer = await generateWavViaV1Beta(ai, text, voiceName);
        setCachedBuffer(key, wavBuffer);
        return wavBuffer;
      } catch (err) {
        lastError = err;
        const status = extractStatusCode(err);
        const retryable = status === 429 || status >= 500;
        if (!retryable || attempt === maxAttempts) {
          throw err;
        }
        await sleep(450 * Math.pow(2, attempt - 1));
      }
    }

    throw lastError instanceof Error
      ? lastError
      : new Error('Unable to synthesize Rosary narration.');
  })();

  inFlightRequests.set(key, workPromise);
  try {
    const wavBuffer = await workPromise;
    return { wavBuffer, cacheHit: false, voiceName };
  } finally {
    inFlightRequests.delete(key);
  }
}
