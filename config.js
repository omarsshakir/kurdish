// Central configuration for the Kurdish TTS provider.
// Never hardcode credentials anywhere else in the app — always import CONFIG.
export const CONFIG = {
  // kurdishtts.com's API only sends Access-Control-Allow-Origin:
  // https://kurdishtts.com, so browsers block calling it directly from any
  // other site — routed instead through a Cloudflare Worker relay
  // (cloudflare-worker/tts-proxy.js, deployed as "kurdish-tts-proxy" on the
  // omar-algopath.workers.dev subdomain) which calls kurdishtts.com
  // server-to-server and returns the audio with permissive CORS headers.
  TTS_API_URL: "https://kurdish-tts-proxy.omar-algopath.workers.dev",
  // The real kurdishtts.com API key lives only in the Cloudflare Worker's
  // secret store now (see cloudflare-worker/README.md) — never put it here,
  // it would be visible to anyone who views source on the deployed site.
  TTS_VOICE: "sorani_85",
  ENABLE_REMOTE_TTS: true,
};
