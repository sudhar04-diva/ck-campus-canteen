// Auth handler v2 - supports login, register, qr-login
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import * as bcrypt from "https://deno.land/x/bcrypt@v0.4.1/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const { action, email, password, fullName, year, department, qrCode } = await req.json();

    // ===== QR AUTH =====
    if (action === 'qr-login') {
      const trimmed = (qrCode || '').toString().trim();
      console.log('[auth-handler] QR login attempt:', trimmed);

      if (!trimmed) {
        return new Response(JSON.stringify({ success: false, message: 'QR code is required' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const { data: user, error: qrError } = await supabase
        .from('List')
        .select('*')
        .eq('QR', trimmed)
        .maybeSingle();

      console.log('[auth-handler] QR lookup result:', JSON.stringify({ found: !!user, error: qrError?.message }));

      if (qrError) {
        return new Response(JSON.stringify({ success: false, message: 'Database error: ' + qrError.message }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      if (!user) {
        return new Response(JSON.stringify({ success: false, message: 'Student not found' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      return new Response(JSON.stringify({
        success: true,
        user: {
          name: user.Name,
          email: user.Email,
          year: user.Year,
          department: user.Department,
        },
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // ===== REGISTER =====
    if (action === 'register') {
      const { data: existing } = await supabase
        .from('List')
        .select('Email')
        .eq('Email', email)
        .maybeSingle();

      if (existing) {
        return new Response(JSON.stringify({ error: 'Email already registered' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const hash = await bcrypt.hash(password);

      const { error: insertError } = await supabase.from('List').insert({
        Name: fullName,
        Email: email,
        Password: null,
        password_hash: hash,
        Year: year,
        Department: department,
      });

      if (insertError) {
        return new Response(JSON.stringify({ error: insertError.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // ===== LOGIN =====
    if (action === 'login') {
      const { data: user, error: fetchError } = await supabase
        .from('List')
        .select('*')
        .eq('Email', email)
        .maybeSingle();

      if (fetchError || !user) {
        return new Response(JSON.stringify({ error: 'Invalid email or password' }), {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      let valid = false;
      if (user.password_hash) {
        valid = await bcrypt.compare(password, user.password_hash);
      } else if (user.Password === password) {
        valid = true;
        const hash = await bcrypt.hash(password);
        await supabase
          .from('List')
          .update({ password_hash: hash, Password: null })
          .eq('Email', email);
      }

      if (!valid) {
        return new Response(JSON.stringify({ error: 'Invalid email or password' }), {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      return new Response(JSON.stringify({
        success: true,
        user: {
          name: user.Name,
          email: user.Email,
          year: user.Year,
          department: user.Department,
        },
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ error: 'Invalid action' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
