import { serverSupabaseUser, serverSupabaseClient } from '#supabase/server'

export default defineEventHandler(async (event) => {
  const user = await serverSupabaseUser(event)
  if (!user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Login required'
    })
  }

  const body = await readBody<{ code: string }>(event)
  const code = body.code?.toUpperCase().trim()

  if (!code) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Code required'
    })
  }

  const client = await serverSupabaseClient(event)

  const { data: codeData } = await client
    .from('upgrade_codes')
    .select('*')
    .eq('code', code)
    .eq('used', false)
    .single()

  if (!codeData) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid or already used code'
    })
  }

  await client
    .from('upgrade_codes')
    .update({ 
      used: true,
      used_by: user.id,
      used_at: new Date().toISOString()
    })
    .eq('code', code)

  await client
    .from('profiles')
    .update({ 
      plan: codeData.plan,
      updated_at: new Date().toISOString()
    })
    .eq('id', user.id)

  return { success: true, plan: codeData.plan }
})
