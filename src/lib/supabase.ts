import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const chave = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
/** Sem as chaves o app roda em modo local, com dados de exemplo. */
export const supabase = url && chave ? createClient(url, chave) : null
