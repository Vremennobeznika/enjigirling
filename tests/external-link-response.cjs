'use strict';

const blockedTitles = /^(?:checking (?:your|the) browser(?: before accessing(?: .*)?)?|just a moment|access denied|attention required(?:\s*\|\s*cloudflare)?|verify (?:that )?you (?:are|['’]re) (?:human|not a robot))[\s.!…]*$/i;
const byteLimit = 48 * 1024;

async function isAccessChallenge(response) {
  if (response.headers.get('cf-mitigated')?.trim().toLowerCase() === 'challenge') return true;
  if (!/^text\/html(?:\s*;|$)/i.test(response.headers.get('content-type')?.trim() || '')) return false;
  const reader = response.body?.getReader();
  if (!reader) return false;
  const decoder = new TextDecoder();
  let examined = 0;
  let html = '';
  try {
    while (examined < byteLimit) {
      const {value, done} = await reader.read();
      if (done) break;
      const bytes = value.subarray(0, byteLimit - examined);
      examined += bytes.length;
      html += decoder.decode(bytes, {stream:true});
      const match = html.match(/<title\b[^>]*>([^<]{1,400})<\/title\s*>/i);
      if (match) return blockedTitles.test(match[1].replace(/&(?:nbsp|#160);/gi,' ').trim());
      if (/<\/head\s*>/i.test(html)) break;
    }
    return false;
  } finally {
    await reader.cancel().catch(()=>{});
    reader.releaseLock();
  }
}

module.exports={isAccessChallenge};
