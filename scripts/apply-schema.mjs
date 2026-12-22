/**
 * Aplica o schema SQL no Supabase via pg connection string
 * Uso: node --env-file=.env scripts/apply-schema.mjs
 * Requer: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 */

import { readFileSync } from 'fs';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const faltando = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY'].filter((nome) => !process.env[nome]);
if (faltando.length > 0) {
  console.error(`Falta definir no ambiente: ${faltando.join(', ')}`);
  process.exit(1);
}

const sql = readFileSync('supabase/migrations/00001_initial_schema.sql', 'utf8');

// Supabase REST API não executa SQL bruto — usar fetch direto no endpoint de admin
const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/pg_query`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${SERVICE_KEY}`,
    'apikey': SERVICE_KEY,
  },
  body: JSON.stringify({ sql }),
});

if (!response.ok) {
  // Tentar via direct db connection info
  console.log('Status:', response.status);
  const text = await response.text();
  console.log('Response:', text);
  console.log('\n--- INSTRUÇÃO MANUAL ---');
  console.log('Cole o conteúdo de supabase/migrations/00001_initial_schema.sql');
  console.log('no SQL Editor do projeto: https://supabase.com/dashboard');
} else {
  console.log('Schema aplicado com sucesso!');
}
