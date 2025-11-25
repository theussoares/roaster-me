<template>
  <div class="min-h-screen bg-neutral-950 flex flex-col items-center justify-center text-center p-6">
    <div v-if="status === 'loading'">
      <RefreshCw class="w-16 h-16 text-rose-500 animate-spin mb-6 mx-auto" />
      <h1 class="text-2xl font-bold text-white">Confirmando pagamento...</h1>
      <p class="text-neutral-500 text-sm mt-2">Aguarde enquanto atualizamos seu plano.</p>
    </div>

    <div v-else-if="status === 'success'">
      <div class="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(34,197,94,0.4)]">
        <Check class="w-10 h-10 text-black font-bold" />
      </div>
      <h1 class="text-4xl font-black text-white mb-4">Upgrade Confirmado! 🔥</h1>
      <p class="text-neutral-400 mb-8 text-lg">Seu plano <strong>{{ planActivated.toUpperCase() }}</strong> já está ativo.</p>
      <NuxtLink to="/" class="inline-block bg-white text-black px-8 py-4 rounded-xl font-black hover:scale-105 transition transform">
        VOLTAR E FRITAR
      </NuxtLink>
    </div>

    <div v-else-if="status === 'timeout'">
      <div class="text-6xl mb-4">⏳</div>
      <h1 class="text-3xl font-bold text-yellow-500 mb-4">Pagamento em Processamento</h1>
      <p class="text-neutral-400 mb-8 max-w-md mx-auto">Ainda não recebemos a confirmação do banco. Não se preocupe, seu plano será atualizado automaticamente em alguns instantes.</p>
      <NuxtLink to="/" class="text-neutral-500 underline hover:text-white">Voltar ao início</NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { RefreshCw, Check } from 'lucide-vue-next';
import { useLimits } from '../composables/useLimits';

const limits = useLimits();
const user = useSupabaseUser();

const status = ref<'loading' | 'success' | 'timeout'>('loading');
const planActivated = ref('');

onMounted(async () => {
  if (!user.value) {
    navigateTo('/');
    return;
  }

  // Polling para verificar se o plano mudou
  let attempts = 0;
  const maxAttempts = 10; // 20 segundos

  const checkPlan = async () => {
    await limits.fetchProfile();
    const currentPlan = limits.profile.value?.plan;

    if (currentPlan === 'basic' || currentPlan === 'pro') {
      planActivated.value = currentPlan;
      status.value = 'success';
      
      // Efeito visual
      if (typeof window !== 'undefined') {
        import('canvas-confetti').then(confetti => {
          confetti.default({ particleCount: 200, spread: 100 });
        });
      }
      return true;
    }
    return false;
  };

  // Tenta imediatamente
  if (await checkPlan()) return;

  // Loop de verificação
  const interval = setInterval(async () => {
    attempts++;
    const success = await checkPlan();
    
    if (success) {
      clearInterval(interval);
    } else if (attempts >= maxAttempts) {
      clearInterval(interval);
      status.value = 'timeout';
    }
  }, 2000);
});
</script>