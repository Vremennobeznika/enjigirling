'use strict';

const blockedTitles = /^(?:checking (?:your|the) browser(?: before accessing(?: .*)?)?|just a moment|client challenge|access denied|attention required(?:\s*\|\s*cloudflare)?|verify (?:that )?you (?:are|['’]re) (?:human|not a robot))[\s.!…]*$/i;
const missingTitles = /^(?:(?:error|ошибка)\s+)?(?:404|410)(?:\s*[-–—:|]\s*(?:page not found|not found|gone|страница не найдена))?$|^(?:page not found|not found|страница не найдена)[.!]?$/i;
const byteLimit = 48 * 1024;

async function semanticResponseIssue(response, requestedUrl = response.url) {
  if (response.headers.get('cf-mitigated')?.trim().toLowerCase() === 'challenge' ||
      response.headers.get('x-amzn-waf-action')?.trim().toLowerCase() === 'challenge') return 'access_challenge';
  if (!/^(?:text\/html|application\/xhtml\+xml)(?:\s*;|$)/i.test(response.headers.get('content-type')?.trim() || '')) return null;
  let expectsPdf = false;
  try { expectsPdf = /\.pdf$/i.test(new URL(requestedUrl).pathname); } catch {}
  const fallback = expectsPdf ? 'pdf_returned_html' : null;
  const reader = response.body?.getReader();
  if (!reader) return fallback;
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
      if (match) {
        const title = match[1].replace(/&(?:nbsp|#160);/gi,' ').trim();
        if (blockedTitles.test(title)) return 'access_challenge';
        if (missingTitles.test(title)) return 'missing_page_title';
        return fallback;
      }
      if (/<\/head\s*>/i.test(html)) break;
    }
    return fallback;
  } finally {
    await reader.cancel().catch(()=>{});
    reader.releaseLock();
  }
}

const isAccessChallenge = async response => (await semanticResponseIssue(response)) === 'access_challenge';
module.exports={semanticResponseIssue,isAccessChallenge};
