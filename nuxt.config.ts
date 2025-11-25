// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-11-24',
  devtools: { enabled: true },
  ssr: true,
  modules: ['@nuxtjs/tailwindcss', '@nuxtjs/supabase'],
  runtimeConfig: {
    openaiApiKey: process.env.OPENAI_API_KEY, // Variável de ambiente segura
    geminiApiKey: process.env.GEMINI_API_KEY,
    public: {
      cartPandaBasicLink: 'SEU_LINK_CHECKOUT_BASIC', // R$ 9,90
      cartPandaProLink: 'SEU_LINK_CHECKOUT_PRO',     // R$ 19,90
    }
  },
  
  supabase: {
    redirect: false // Vamos controlar o redirecionamento manualmente
  },

  app: {
    head: {
      title: 'X Vibe Check',
      meta: [
        { name: 'description', content: 'AI Profile Roaster' }
      ]
    }
  }
})
