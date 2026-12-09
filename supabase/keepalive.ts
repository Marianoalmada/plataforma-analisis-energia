// Edge Function: keepalive
// Mantiene "activo" el proyecto free de Supabase: la política de pausa
// (https://supabase.com/docs/guides/platform/project-pausing) deja de pausar
// proyectos con "unas pocas consultas a la base de datos por día".
// Esta función ejecuta una consulta trivial con la service key y responde
// {ok:true} — no expone datos ni requiere autenticación.
// La invoca el workflow .github/workflows/keepalive-supabase.yml (1 vez/día).
// Desplegada desde el dashboard (Editor); este archivo es la copia de referencia.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    const service = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { autoRefreshToken: false, persistSession: false } }
    );
    // Consulta trivial a la base de datos = actividad de proyecto
    const { error } = await service.from('app_config').select('id').limit(1);
    if (error && error.code !== 'PGRST116') throw error;
    return new Response(JSON.stringify({ ok: true }), { headers: { ...CORS, 'Content-Type': 'application/json' } });
  } catch (e) {
    return new Response(JSON.stringify({ error: e?.message || String(e) }), { status: 400, headers: { ...CORS, 'Content-Type': 'application/json' } });
  }
});
