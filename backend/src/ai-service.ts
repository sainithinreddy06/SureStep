import { GoogleGenAI, Type } from '@google/genai';
import type { AppConfig } from './config.js';
import { ApiError } from './errors.js';
import type { RangerRequest } from './schemas.js';

const terrainFeatures = ['Rock', 'Loose stones', 'Soil', 'Vegetation', 'Snow', 'Surface water'] as const;
const imagePattern = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/;

export interface AiServiceContract {
  ranger(input: RangerRequest, signal?: AbortSignal): Promise<{ reply: string; limitations: string }>;
  analyzeImage(imageBase64: string, signal?: AbortSignal): Promise<{ features: string[]; limitations: string; stored: false }>;
}

export class AiService implements AiServiceContract {
  private readonly client: GoogleGenAI | null;

  constructor(private readonly config: AppConfig) {
    this.client = config.geminiApiKey ? new GoogleGenAI({ apiKey: config.geminiApiKey }) : null;
  }

  private requireClient(): GoogleGenAI {
    if (!this.client) throw new ApiError(503, 'AI_UNAVAILABLE', 'AI service is not configured');
    return this.client;
  }

  async ranger(input: RangerRequest, signal?: AbortSignal) {
    try {
      const response = await this.requireClient().models.generateContent({
        model: 'gemini-3.8-flash',
        contents: [
          ...input.history.map(item => ({ role: item.role, parts: [{ text: item.text }] })),
          { role: 'user', parts: [{ text: input.message }] },
        ],
        config: {
          systemInstruction: 'You are SureStep Ranger AI. Give general outdoor information in plain language. Never claim the user is safe, give foot-placement instructions, or infer location, weather, hazards, or trail conditions. The request contains no device location.',
          temperature: 0.4,
          abortSignal: signal,
          httpOptions: { timeout: Math.min(this.config.requestTimeoutMs - 500, 15_000) },
        },
      });
      const reply = response.text?.trim();
      if (!reply) throw new Error('empty response');
      return { reply, limitations: 'General information only; no live location or trail conditions were provided.' };
    } catch (error) {
      if (signal?.aborted) throw new ApiError(499, 'REQUEST_CANCELLED', 'The request was cancelled');
      if (error instanceof ApiError) throw error;
      throw new ApiError(503, 'AI_UNAVAILABLE', 'Ranger AI is unavailable');
    }
  }

  async analyzeImage(imageBase64: string, signal?: AbortSignal) {
    const match = imagePattern.exec(imageBase64);
    if (!match || match[2].length % 4 !== 0 || Buffer.byteLength(match[2], 'base64') > 8 * 1024 * 1024) {
      throw new ApiError(400, 'INVALID_IMAGE', 'Provide a JPEG, PNG, or WebP image up to 8 MB');
    }
    try {
      const response = await this.requireClient().models.generateContent({
        model: 'gemini-3.8-flash',
        contents: { parts: [
          { inlineData: { mimeType: match[1], data: match[2] } },
          { text: 'List only recognizable surface features directly visible in the image. Return an empty list if none can be identified. Do not estimate slope, safety, hazards, friction, or foot placement.' },
        ] },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: { features: { type: Type.ARRAY, items: { type: Type.STRING, enum: [...terrainFeatures] } } },
            required: ['features'],
          },
          abortSignal: signal,
          httpOptions: { timeout: Math.min(this.config.requestTimeoutMs - 500, 15_000) },
        },
      });
      const features: unknown = JSON.parse(response.text ?? '').features;
      if (!Array.isArray(features) || !features.every(feature => typeof feature === 'string' && terrainFeatures.includes(feature as typeof terrainFeatures[number]))) {
        throw new Error('invalid model response');
      }
      return {
        features: [...new Set(features as string[])],
        limitations: 'Experimental visual description only; not a safety or foot-placement assessment.',
        stored: false as const,
      };
    } catch (error) {
      if (signal?.aborted) throw new ApiError(499, 'REQUEST_CANCELLED', 'The request was cancelled');
      if (error instanceof ApiError) throw error;
      throw new ApiError(503, 'AI_UNAVAILABLE', 'Terrain image analysis is unavailable');
    }
  }
}
