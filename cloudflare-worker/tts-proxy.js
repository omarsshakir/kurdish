// Cloudflare Worker: CORS-safe relay for the KurdishTTS API.
//
// Why this exists: kurdishtts.com only sends
// Access-Control-Allow-Origin: https://kurdishtts.com, so browsers block any
// other site from calling it directly (fetch() fails with a CORS error no
// matter how correct the request is). This worker runs server-side, calls
// kurdishtts.com itself (server-to-server calls aren't subject to CORS), and
// returns the audio to the browser with permissive CORS headers attached.
//
// Bonus: the real API key now lives only in this worker's secret store, not
// in the frontend's config.js — it's no longer visible to anyone who views
// source on the deployed site.
//
// Deploy: see cloudflare-worker/README.md for the 5-minute setup.

const KURDISH_TTS_URL = "https://www.kurdishtts.com/api/tts-proxy";

// Restrict to your deployed site once you know its origin (GitHub Pages URL,
// custom domain, etc). "*" works everywhere but allows any site to use your
// key/quota through this worker.
const ALLOWED_ORIGIN = "https://omarsshakir.github.io";

const corsHeaders = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405, headers: corsHeaders });
    }

    let payload;
    try {
      payload = await request.json();
    } catch {
      return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { text, voice } = payload;
    if (!text || !voice) {
      return new Response(JSON.stringify({ error: "Missing text or voice" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const upstream = await fetch(KURDISH_TTS_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": env.KURDISH_TTS_API_KEY,
      },
      body: JSON.stringify({ text, voice }),
    });

    if (!upstream.ok) {
      const detail = await upstream.text();
      return new Response(JSON.stringify({ error: "Upstream TTS request failed", status: upstream.status, detail }), {
        status: upstream.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(upstream.body, {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": upstream.headers.get("Content-Type") || "audio/wav",
      },
    });
  },
};
