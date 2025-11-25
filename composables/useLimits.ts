// composables/useLimits.ts
import { PLANS } from "../utils/constantes";
import type { Profile } from "../types";

export const useLimits = () => {
    const user = useSupabaseUser();
    const client = useSupabaseClient();

    // Estado local do perfil (para UI instantânea)
    const profile = useState<Profile | null>('user_profile', () => null);
    const config = useRuntimeConfig();

    const upgradeCode = ref('')
    const upgrading = ref(false)

    const goToCheckout = (planType: 'basic' | 'pro') => {
        if (!user.value) {
            alert("Faça login primeiro!");
            return;
        }
        
        const email = user.value.email
        const link = planType === 'basic' 
            ? `${config.public.cartPandaBasicLink}?email=${encodeURIComponent(email || '')}`
            : `${config.public.cartPandaProLink}?email=${encodeURIComponent(email || '')}`
        
        window.open(link, '_blank')
    }

    const applyUpgradeCode = async () => {
        if (!user.value || !upgradeCode.value) return
        
        upgrading.value = true
        try {
            const { plan } = await $fetch('/api/upgrade', {
                method: 'POST',
                body: { code: upgradeCode.value }
            })
            if (profile.value) profile.value.plan = plan
            upgradeCode.value = ''
            alert(`Upgrade para ${plan.toUpperCase()} ativado!`)
            await fetchProfile()
        } catch (e: any) {
            alert(e.data?.statusMessage || 'Código inválido')
        } finally {
            upgrading.value = false
        }
    };

    // Carregar perfil do Supabase
    const fetchProfile = async () => {
        if (!user.value) return;
        const { data } = await client
            .from('profiles')
            .select('*')
            .eq('id', user.value.id)
            .single();

        // Lógica de reset diário no front para garantir
        if (data) {
            const profileData = data as unknown as Profile;
            const lastDate = new Date(profileData.last_reset).getDate();
            const today = new Date().getDate();
            if (lastDate !== today) {
                // Resetar visualmente, o back atualizaria na proxima writte
                profileData.roasts_today = 0;
                profileData.downloads_today = 0;
            }
            profile.value = profileData;
        }
    };

    // Checar se pode fazer Roast
    const canRoast = () => {
        if (!user.value) {
            // Lógica Anônima (LocalStorage)
            const today = new Date().toDateString();
            const localData = JSON.parse(localStorage.getItem('anon_limit') || '{}');
            if (localData.date !== today) {
                localStorage.setItem('anon_limit', JSON.stringify({ date: today, count: 0 }));
                return true;
            }
            return localData.count < PLANS.anonymous.roasts;
        }

        // Lógica Logado
        const plan = profile.value?.plan || 'free';
        const limit = PLANS[plan].roasts;
        return (profile.value?.roasts_today || 0) < limit;
    };

    // Registrar Roast
    const consumeRoast = async () => {
        if (!user.value) {
            const today = new Date().toDateString();
            localStorage.setItem('anon_limit', JSON.stringify({ date: today, count: 1 }));
            return;
        }
        // Incrementa apenas visualmente (Otimistic UI)
        // A API /api/roast já incrementa no banco de dados com segurança
        if (profile.value) {
            profile.value.roasts_today++; 
        }
    };

    // Checar se pode baixar
    const canDownload = () => {
        if (!user.value) return false; // Anônimo não baixa
        const plan = profile.value?.plan || 'free';
        const limit = PLANS[plan].downloads;
        return (profile.value?.downloads_today || 0) < limit;
    };

    // Registrar Download
    const consumeDownload = async () => {
        if (!user.value) return;
        if (profile.value) {
            profile.value.downloads_today++;
            await client.from('profiles').update({ downloads_today: profile.value.downloads_today } as any).eq('id', user.value.id);
        }
    };

    return {
        user,
        profile,
        fetchProfile,
        canRoast,
        consumeRoast,
        canDownload,
        consumeDownload,
        goToCheckout,
        upgradeCode,
        upgrading,
        applyUpgradeCode,
        PLANS
    };
};