'use strict';
const assert=require('node:assert/strict');
const {isAccessChallenge}=require('./external-link-response.cjs');
const html=(text,extra={})=>new Response(text,{headers:{'content-type':'text/html; charset=utf-8',...extra}});
(async()=>{
  assert.equal(await isAccessChallenge(html('<title>Checking your browser</title>')),true);
  assert.equal(await isAccessChallenge(html('<title>Just a moment…</title>')),true);
  assert.equal(await isAccessChallenge(html('<title>Engineering journal</title>',{'cf-mitigated':'challenge'})),true);
  assert.equal(await isAccessChallenge(html('<title>How browser verification works</title>')),false);
  assert.equal(await isAccessChallenge(html('<title>Engineering journal</title><p>Security: never enter passwords on a challenge page.</p>')),false);
  assert.equal(await isAccessChallenge(new Response('<title>Just a moment…</title>',{headers:{'content-type':'text/plain'}})),false);
  assert.equal(await isAccessChallenge(html(' '.repeat(64*1024)+'<title>Just a moment…</title>')),false);
  const chunks=['<html><title>Checking ', 'your browser</title></html>'].map(x=>Buffer.from(x));
  const split=new Response(new ReadableStream({pull(c){chunks.length?c.enqueue(chunks.shift()):c.close();}}),{headers:{'content-type':'text/html'}});
  assert.equal(await isAccessChallenge(split),true);
  console.log('8/8 link response checks passed');
})().catch(err=>{console.error(err);process.exitCode=1;});
