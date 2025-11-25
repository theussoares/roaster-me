<template>
  <div
    class="min-h-screen bg-neutral-950 text-neutral-200 font-sans selection:bg-rose-500 selection:text-white flex flex-col md:flex-row overflow-hidden"
  >
    <aside
      v-if="user"
      class="hidden md:flex flex-col w-64 border-r border-neutral-900 bg-neutral-950/50 p-4 overflow-y-auto"
    >
      <h3
        class="text-neutral-500 font-bold text-xs uppercase tracking-widest mb-4"
      >
        Histórico
      </h3>
      <div class="space-y-2">
        <div
          v-for="item in history"
          :key="item.id"
          @click="loadFromHistory(item)"
          class="p-3 rounded cursor-pointer hover:bg-neutral-900 transition border border-transparent hover:border-neutral-800"
        >
          <div class="font-bold text-white text-sm">@{{ item.handle }}</div>
          <div class="text-xs text-neutral-500 truncate">
            {{ item.content.archetype }}
          </div>
        </div>
      </div>

      <div class="mt-auto pt-4 border-t border-neutral-800">
        <div class="text-xs text-neutral-400 mb-2">
          Roasts hoje: {{ profile?.roasts_today || 0 }} /
          {{ limits.PLANS[profile?.plan || "free"].roasts }}
        </div>
        <div class="text-xs text-neutral-400 mb-4">
          Downloads hoje: {{ profile?.downloads_today || 0 }} /
          {{ limits.PLANS[profile?.plan || "free"].downloads }}
        </div>
        <a
          @click.prevent="limits.goToCheckout('basic')"
          href="#"
          class="block w-full py-2 text-center bg-rose-600/20 text-rose-500 text-xs font-bold rounded hover:bg-rose-600 hover:text-white transition"
        >
          UPGRADE ⚡
        </a>
      </div>
    </aside>

    <div class="flex-1 flex flex-col h-screen overflow-y-auto items-center">
      <nav
        class="w-full p-4 md:p-6 flex justify-between items-center border-b border-neutral-900 bg-neutral-950/80 backdrop-blur-sm sticky top-0 z-50"
      >
        <div class="flex items-center gap-2">
          <Flame class="text-rose-500 w-5 h-5 md:w-6 md:h-6 animate-pulse" />
          <h1 class="font-bold text-lg md:text-xl tracking-tighter text-white">
            X VIBE <span class="text-rose-500">CHECK</span>
          </h1>
        </div>
        <div class="flex gap-2">
          <button
            @click="toggleLang"
            class="px-3 py-1.5 bg-neutral-900 rounded-full text-[10px] font-mono border border-neutral-800"
          >
            {{ lang === "en" ? "EN" : "PT" }}
          </button>
          <button
            v-if="!user"
            @click="showAuthModal = true"
            class="px-4 py-1.5 bg-white text-black rounded-full text-xs font-bold hover:bg-neutral-200"
          >
            Entrar
          </button>
          <button
            v-else
            @click="logout"
            class="px-3 py-1.5 text-neutral-500 text-xs hover:text-white"
          >
            Sair
          </button>
        </div>
      </nav>

      <main
        class="w-full max-w-3xl px-4 pt-6 md:pt-12 flex flex-col gap-6 pb-20"
      >
        <div class="text-center space-y-3">
          <h2
            class="text-4xl md:text-6xl font-black tracking-tighter text-white cyber-glitch"
          >
            {{ t.title }}
          </h2>
          <p class="text-neutral-400 text-sm md:text-lg max-w-lg mx-auto">
            {{ t.subtitle }}
          </p>
        </div>

        <div
          v-if="!result"
          class="bg-neutral-900/50 p-1 rounded-2xl border border-neutral-800 shadow-xl"
        >
          <textarea
            class="w-full h-32 md:h-40 bg-neutral-950/80 rounded-xl p-4 text-neutral-300 focus:outline-none focus:ring-2 focus:ring-rose-500/50 resize-none font-mono text-base"
            :placeholder="t.placeholder"
            v-model="inputText"
          ></textarea>
          <div class="p-2">
            <div class="flex gap-2 mb-2">
              <input
                v-model="handleInput"
                type="text"
                placeholder="@usuario"
                class="bg-neutral-950 border border-neutral-800 rounded p-2 text-sm flex-1 text-white outline-none focus:border-rose-500"
              />
            </div>
            <button
              @click="handleRoast"
              :disabled="loading || !inputText"
              class="w-full py-3 bg-rose-600 hover:bg-rose-500 disabled:bg-neutral-800 disabled:text-neutral-500 text-white font-black uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-rose-900/20"
            >
              <span v-if="loading" class="flex items-center gap-2"
                ><RefreshCw class="animate-spin" /> {{ t.buttonLoading }}</span
              >
              <span v-else>{{ t.buttonRoast }}</span>
            </button>
          </div>
        </div>

        <div
          v-if="error"
          class="p-4 bg-red-900/20 border border-red-800 text-red-400 rounded text-center text-xs font-mono"
        >
          {{ error }}
        </div>

        <div v-if="result" class="animate-fade-in-up space-y-6">
          <div
            ref="cardRef"
            class="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden relative shadow-2xl shadow-neutral-950"
          >
            <div
              class="bg-neutral-950 p-4 border-b border-neutral-800 flex flex-col md:flex-row justify-between items-center"
            >
              <div class="flex items-center gap-3">
                <div
                  class="w-12 h-12 bg-gradient-to-br from-rose-500 to-purple-600 rounded-lg flex items-center justify-center font-bold text-2xl text-white"
                >
                  {{ result.verdict[0] }}
                </div>
                <div>
                  <div class="text-xs text-neutral-500 font-mono uppercase">
                    {{ t.shareTitle }}
                  </div>
                  <div class="text-xl font-bold text-white">
                    {{ result.archetype }}
                  </div>
                </div>
              </div>
              <div class="text-right">
                <div class="text-rose-500 font-black text-2xl">
                  {{ result.verdict }}
                </div>
              </div>
            </div>
            <div class="p-6 space-y-4">
              <p class="text-lg leading-relaxed text-neutral-200">
                {{ result.roastText }}
              </p>
            </div>
            <div
              class="bg-neutral-950 py-2 text-center border-t border-neutral-800"
            >
              <span class="text-[10px] font-mono text-neutral-600"
                >X VIBE CHECK</span
              >
            </div>
          </div>

          <div class="flex flex-col gap-3">
            <button
              @click="handleDownload"
              class="w-full py-3 bg-green-600 hover:bg-green-500 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition"
            >
              <Download :size="18" />
              {{
                user
                  ? `Baixar Imagem (${
                      limits.canDownload() ? "Disponível" : "Limite Atingido"
                    })`
                  : "Baixar (Login Necessário)"
              }}
              <Lock v-if="!user || !limits.canDownload()" :size="14" />
            </button>
            <button
              @click="reset"
              class="w-full py-3 bg-neutral-800 text-white rounded-xl font-bold hover:bg-neutral-700"
            >
              Tentar Outro
            </button>
          </div>
        </div>
      </main>
    </div>

    <AuthModal :isOpen="showAuthModal" @close="showAuthModal = false" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from "vue";
import { Flame, Globe, RefreshCw, Download, Lock } from "lucide-vue-next";
import html2canvas from "html2canvas";
import confetti from "canvas-confetti";
import { DICTIONARY } from "../utils/constantes";
import { useLimits } from "../composables/useLimits";
import type { RoastResult } from "../types";

const config = useRuntimeConfig();
const supabase = useSupabaseClient();
const limits = useLimits();
const user = useSupabaseUser();

const lang = ref<"en" | "pt">("en");
const inputText = ref("");
const handleInput = ref("");
const loading = ref(false);
const result = ref<RoastResult | null>(null);
const error = ref("");
const cardRef = ref<HTMLElement | null>(null);
const showAuthModal = ref(false);
const history = ref<{ id: string; handle: string; content: RoastResult }[]>([]);

const t = computed(() => DICTIONARY[lang.value]);

// Sincronizar perfil ao carregar
onMounted(async () => {
  await limits.fetchProfile();
  if (user.value) fetchHistory();

  // Recuperar roast pendente se o usuário acabou de logar
  const pendingRoast = localStorage.getItem("pending_roast");
  if (pendingRoast && user.value) {
    const data = JSON.parse(pendingRoast);
    await saveRoastToHistory(data.handle, data.result);
    result.value = data.result;
    inputText.value = data.text; // restaurar texto
    localStorage.removeItem("pending_roast");
  }
});

const toggleLang = () => {
  lang.value = lang.value === "en" ? "pt" : "en";
};

const handleRoast = async () => {
  if (!limits.canRoast()) {
    if (!user.value) {
      showAuthModal.value = true; // Força login se atingiu limite anonimo
      return;
    }
    alert("Limite diário atingido! Faça upgrade para continuar.");
    return;
  }

  loading.value = true;
  error.value = "";

  try {
    const data = await $fetch<RoastResult>("/api/roast", {
      method: "POST",
      body: {
        handle: handleInput.value || "Anon",
        input: inputText.value, // Corrigido de userContent para input
        language: lang.value,
      },
    });

    result.value = data;
    limits.consumeRoast(); // Decrementa contador visualmente
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });

    if (user.value) {
      // O servidor já salva, mas atualizamos a lista local
      fetchHistory();
    } else {
      // Salva localmente para recuperar se ele logar agora
      localStorage.setItem(
        "pending_roast",
        JSON.stringify({
          handle: handleInput.value,
          result: data,
          text: inputText.value,
        })
      );
    }
  } catch (err) {
    error.value = "Erro ao conectar com a IA ou limite atingido.";
  } finally {
    loading.value = false;
  }
};

const handleDownload = async () => {
  if (!user.value) {
    showAuthModal.value = true;
    return;
  }

  if (!limits.canDownload()) {
    if (confirm("Limite atingido! Liberar ilimitado por R$ 19,90?")) {
      limits.goToCheckout("pro"); // Usa a função segura agora
    }
    return;
  }

  if (cardRef.value) {
    const canvas = await html2canvas(cardRef.value, {
      backgroundColor: "#0a0a0a",
      scale: 2,
    });
    const link = document.createElement("a");
    link.download = `roast.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    limits.consumeDownload();
  }
};

// Banco de Dados Helpers
const saveRoastToHistory = async (handle: string, content: RoastResult) => {
  if (!user.value) return;
  // Função auxiliar apenas para o caso de recuperação de pending_roast
  // O fluxo normal salva no servidor
  await supabase.from("roasts").insert({
    user_id: user.value.id,
    handle,
    content,
  } as any);
  fetchHistory();
};

const fetchHistory = async () => {
  const { data } = await supabase
    .from("roasts")
    .select("*")
    .order("created_at", { ascending: false });
  history.value = (data as any[]) || [];
};

const loadFromHistory = (item: { content: RoastResult }) => {
  result.value = item.content;
  inputText.value = "Carregado do histórico";
};

const logout = async () => {
  await supabase.auth.signOut();
  limits.profile.value = null;
  history.value = [];
  window.location.reload();
};

const reset = () => {
  result.value = null;
  inputText.value = "";
};
</script>
