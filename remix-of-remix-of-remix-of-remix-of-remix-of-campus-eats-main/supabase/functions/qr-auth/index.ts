import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const url = Deno.env.get('SUPABASE_URL');
    const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!url || !key) {
      console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
      return new Response(JSON.stringify({ success: false, message: 'Server configuration error' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(url, key);

    const body = await req.json();
    const qrCode = (body.qrCode || body.studentId || '').toString().trim();

    console.log('[qr-auth] Received QR code:', qrCode);

    if (!qrCode) {
      return new Response(JSON.stringify({ success: false, message: 'QR code is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: user, error } = await supabase
      .from('List')
      .select('*')
      .eq('QR', qrCode)
      .maybeSingle();

    console.log('[qr-auth] Query result:', JSON.stringify({ user: user ? 'found' : 'not found', error }));

    if (error) {
      console.error('[qr-auth] DB error:', error.message);
      return new Response(JSON.stringify({ success: false, message: 'Database error: ' + error.message }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!user) {
      return new Response(JSON.stringify({ success: false, message: 'Student not found' }), {
        status: 200,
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
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('[qr-auth] Unhandled error:', err.message);
    return new Response(JSON.stringify({ success: false, message: 'Server error: ' + err.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
