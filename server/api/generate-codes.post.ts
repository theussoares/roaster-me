import { serverSupabaseServiceRole } from '#supabase/server'
import crypto from 'crypto'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ plan: 'basic' | 'pro'; quantity?: number }>(event)
  
  if (!body.plan) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Plan required'
    })
  }

  const quantity = body.quantity || 1
  const client = await serverSupabaseServiceRole(event)
  const codes = []

  for (let i = 0; i < quantity; i++) {
    const code = `${body.plan.toUpperCase()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`
    
    await client.from('upgrade_codes').insert({
      code,
      plan: body.plan,
      used: false,
      created_at: new Date().toISOString()
    })
    
    codes.push(code)
  }

  return { success: true, codes }
})
