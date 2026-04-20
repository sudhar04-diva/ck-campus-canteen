import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { encode as hexEncode } from "https://deno.land/std@0.168.0/encoding/hex.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Simple SHA-256 hash with salt
async function hashPassword(password: string, salt?: string): Promise<{ hash: string; salt: string }> {
  const s = salt || crypto.randomUUID();
  const data = new TextEncoder().encode(s + password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashHex = new TextDecoder().decode(hexEncode(new Uint8Array(hashBuffer)));
  return { hash: hashHex, salt: s };
}

async function verifyPassword(password: string, storedHash: string, salt: string): Promise<boolean> {
  const { hash } = await hashPassword(password, salt);
  return hash === storedHash;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const { action, email, password } = await req.json();

    if (action === 'seed') {
      const users = [
        { name: 'Varshini', email: 'Varshini.ac@gmail.com', password: '123#varshi', year: '2nd Year', department: 'CSE', role: 'student' },
        { name: 'Sivapriya', email: 'Sivapriya.ac@gmail.com', password: '123#siva', year: '2nd Year', department: 'IT', role: 'student' },
        { name: 'Sudharshana', email: 'Sudharshana.ac@gmail.com', password: '123#sudhar', year: '2nd Year', department: 'ECE', role: 'student' },
        { name: 'Shanmuga Priya', email: 'Shanmugapriya.ac@gmail.com', password: '123#shannu', year: '2nd Year', department: 'AIDS', role: 'student' },
        { name: 'Abinaya', email: 'abinaya.ac@gmail.com', password: '123#abu', year: '4th Year', department: 'EEE', role: 'student' },
      ];

      let seeded = 0;
      for (const u of users) {
        const { data: existing } = await supabase
          .from('students')
          .select('id')
          .eq('email', u.email)
          .maybeSingle();

        if (!existing) {
          const { hash, salt } = await hashPassword(u.password);
          await supabase.from('students').insert({
            name: u.name,
            email: u.email,
            password_hash: salt + ':' + hash,
            year: u.year,
            department: u.department,
            role: u.role,
          });
          seeded++;
        }
      }

      return new Response(JSON.stringify({ success: true, seeded }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (action === 'login') {
      if (!email || !password) {
        return new Response(JSON.stringify({ error: 'Email and password are required' }), {
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const { data: student, error: fetchError } = await supabase
        .from('students')
        .select('*')
        .ilike('email', email)
        .maybeSingle();

      if (fetchError || !student) {
        return new Response(JSON.stringify({ error: 'Invalid Email or Password' }), {
          status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const [salt, storedHash] = student.password_hash.split(':');
      const valid = await verifyPassword(password, storedHash, salt);
      
      if (!valid) {
        return new Response(JSON.stringify({ error: 'Invalid Email or Password' }), {
          status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      return new Response(JSON.stringify({
        success: true,
        user: {
          id: student.id,
          name: student.name,
          email: student.email,
          year: student.year,
          department: student.department,
          role: student.role,
        },
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ error: 'Invalid action' }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
