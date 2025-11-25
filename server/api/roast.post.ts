// server/api/roast.post.ts
import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";
import { serverSupabaseUser, serverSupabaseClient } from '#supabase/server';
import type { RoastResult } from "../../types";
import { PLANS } from "../../utils/constantes";

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const body = await readBody<{ input: string, language: 'en' | 'pt', handle?: string }>(event);
  const { input, language } = body;

  // 1. Validação de Segurança e Limites
  const user = await serverSupabaseUser(event);
  const client = await serverSupabaseClient(event);

  if (user) {
    const { data: profile } = await client
      .from('profiles')
      .select('plan, roasts_today, last_reset')
      .eq('id', user.id)
      .single();

    if (profile) {
      // Reset diário (Server-side check)
      const lastReset = new Date(profile.last_reset).toDateString();
      const today = new Date().toDateString();
      
      let currentRoasts = profile.roasts_today;
      if (lastReset !== today) {
        currentRoasts = 0;
        // Atualiza data de reset se necessário (lazy update)
        await client.from('profiles').update({ roasts_today: 0, last_reset: new Date() }).eq('id', user.id);
      }

      const userPlan = (profile.plan || 'free') as keyof typeof PLANS;
      const limit = PLANS[userPlan]?.roasts || PLANS.free.roasts;

      if (currentRoasts >= limit) {
        throw createError({
          statusCode: 403,
          statusMessage: "Daily limit reached. Upgrade to continue."
        });
      }
    }
  }

  // Verifica se a chave existe
  if (!config.geminiApiKey) {
    throw createError({
      statusCode: 500,
      statusMessage: "Server Error: API Key is missing."
    });
  }

  // Inicializa a SDK Estável (AI Studio)
  const genAI = new GoogleGenerativeAI(config.geminiApiKey);

  // Configuração do Schema para garantir o JSON
  const schema = {
    description: "Roast profile analysis",
    type: SchemaType.OBJECT,
    properties: {
      archetype: { type: SchemaType.STRING },
      shortBio: { type: SchemaType.STRING },
      roastText: { type: SchemaType.STRING },
      stats: {
        type: SchemaType.OBJECT,
        properties: {
          cringeLevel: { type: SchemaType.NUMBER },
          basedLevel: { type: SchemaType.NUMBER },
          mainCharacterSyndrome: { type: SchemaType.NUMBER },
          iq: { type: SchemaType.NUMBER },
        },
        required: ["cringeLevel", "basedLevel", "mainCharacterSyndrome", "iq"],
      },
      weaknesses: {
        type: SchemaType.ARRAY,
        items: { type: SchemaType.STRING },
      },
      strengths: {
        type: SchemaType.ARRAY,
        items: { type: SchemaType.STRING },
      },
      verdict: { type: SchemaType.STRING },
    },
    required: ["archetype", "shortBio", "roastText", "stats", "weaknesses", "strengths", "verdict"],
  };

  try {
  // Usa o modelo Flash (Rápido e Gratuito)
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: schema as any,
      temperature: 1.2, // Alta criatividade
    },
  });

    const targetLang = language === 'pt' ? 'PORTUGUESE (BRAZIL)' : 'ENGLISH';

    const prompt = `
      You are an elite, savage, sarcastic social media critic AI. 
      Your goal is to "roast" the user based on the text they provide (tweets/bio).
      
      Analyze the text for tone, vocabulary, obsession, and cringe.
      Be harsh but funny. Use internet slang appropriate for the language.
      
      Language Requirement: RESPOND STRICTLY IN ${targetLang}.
      ${targetLang === 'PORTUGUESE (BRAZIL)'
        ? 'Use Brazilian internet slang (biscoiteiro, cringe, tankar, faria limer). Be culturally relevant to Brazil.'
        : 'Use US internet slang (touch grass, main character, red flag).'}

      INPUT TEXT TO ROAST:
      "${input.substring(0, 3000)}"
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    const roastData = JSON.parse(responseText) as RoastResult;

    // 3. Pós-Processamento: Salvar e Incrementar
    if (user) {
      // Incrementa contador
      // Nota: Em alta concorrência, ideal seria usar RPC 'increment_roast', mas update direto serve para MVP
      const { data: currentProfile } = await client.from('profiles').select('roasts_today').eq('id', user.id).single();
      if (currentProfile) {
         await client.from('profiles').update({ 
            roasts_today: currentProfile.roasts_today + 1,
            updated_at: new Date()
         }).eq('id', user.id);
      }

      // Salva histórico
      await client.from('roasts').insert({
        user_id: user.id,
        handle: body.handle || 'unknown', 
        content: roastData,
        created_at: new Date()
      });
    }

    return roastData;

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw createError({
      statusCode: 500,
      statusMessage: "A IA se recusou a ler isso (Erro Interno)."
    });
  }
});