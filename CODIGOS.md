# Sistema de Códigos de Upgrade

## Gerar códigos

Use este endpoint para criar códigos únicos:

```bash
# Gerar 1 código BASIC
curl -X POST http://localhost:3000/api/generate-codes \
  -H "Content-Type: application/json" \
  -d '{"plan": "basic"}'

# Gerar 5 códigos PRO
curl -X POST http://localhost:3000/api/generate-codes \
  -H "Content-Type: application/json" \
  -d '{"plan": "pro", "quantity": 5}'
```

Resposta:
```json
{
  "success": true,
  "codes": ["BASIC-A1B2C3D4", "BASIC-E5F6G7H8"]
}
```

## Como funciona

1. Você gera códigos pelo endpoint
2. Códigos ficam salvos na tabela `upgrade_codes` (disponíveis)
3. Envia o código pro cliente por email
4. Cliente cola no app e ativa
5. Código fica marcado como usado automaticamente

## Criar tabela no Supabase

Execute este SQL no Supabase:

```sql
create table upgrade_codes (
  id uuid default gen_random_uuid() primary key,
  code text unique not null,
  plan text not null,
  used boolean default false,
  used_by uuid references auth.users(id),
  used_at timestamp with time zone,
  created_at timestamp with time zone default now()
);
```
