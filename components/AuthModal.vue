<template>
  <div v-if="isOpen" class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
    <div class="bg-neutral-900 border border-neutral-700 p-6 rounded-2xl w-full max-w-md relative">
      <button @click="$emit('close')" class="absolute top-4 right-4 text-neutral-500 hover:text-white">✕</button>
      
      <h3 class="text-2xl font-bold text-white mb-2">Desbloquear Download 🔓</h3>
      <p class="text-neutral-400 mb-6">Crie uma conta grátis para baixar seu card e ganhar +3 análises extras!</p>

      <button @click="loginWithGoogle" class="w-full bg-white text-black font-bold py-3 rounded-lg hover:bg-neutral-200 transition flex items-center justify-center gap-2 mb-4">
        <svg class="w-5 h-5" viewBox="0 0 24 24"><path fill="currentColor" d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S14.8 2 12.2 2C6.45 2 2 6.45 2 12s4.45 10 10 10c5.1 0 9.4-3.74 9.4-10.9z"/></svg>
        Entrar com Google
      </button>
      
      <div v-if="user" class="mt-4 pt-4 border-t border-neutral-700">
        <p class="text-neutral-400 text-sm mb-2">Código de upgrade</p>
        <div class="flex gap-2">
          <input 
            v-model="upgradeCode" 
            type="text" 
            placeholder="BASIC-XXXXX"
            class="flex-1 bg-neutral-800 border border-neutral-600 rounded px-3 py-2 text-white text-sm uppercase"
          />
          <button 
            @click="applyUpgradeCode" 
            :disabled="upgrading"
            class="bg-blue-600 hover:bg-blue-700 disabled:bg-neutral-700 text-white px-4 py-2 rounded font-medium text-sm transition"
          >
            {{ upgrading ? '...' : 'Ativar' }}
          </button>
        </div>
      </div>
      
      <div class="text-center text-neutral-600 text-xs mt-4">
        Ao entrar, você concorda em ter seu ego destruído.
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps(['isOpen']);
const supabase = useSupabaseClient();
const { upgradeCode, upgrading, applyUpgradeCode } = useLimits();
const user = useSupabaseUser();

const loginWithGoogle = async () => {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin }
  });
  if (error) alert(error.message);
};
</script>