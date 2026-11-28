import test from 'node:test';
import assert from 'node:assert/strict';
import { cachedTopicPdf, topicPdfFileId } from '../src/lib/topic-pdf-cache.ts';
const source = 'https://cst.temple.edu/test.pdf';
const saved = {...process.env};
function configure() {
  Object.assign(process.env, {TOPIC_PDF_CACHE_ENABLED:'true', TOPIC_PDF_APPWRITE_ENDPOINT:'https://fra.cloud.appwrite.io/v1', TOPIC_PDF_APPWRITE_PROJECT:'project', TOPIC_PDF_APPWRITE_BUCKET:'bucket', TOPIC_PDF_APPWRITE_FUNCTION:'worker', TOPIC_PDF_APPWRITE_KEY:'fake-key', TOPIC_PDF_TRANSFER_SECRET:'x'.repeat(32)});
}
test.afterEach(() => {process.env = {...saved};});
test('file IDs are stable, source-specific and Appwrite-compatible', () => {
  assert.equal(topicPdfFileId(source), topicPdfFileId(source));
  assert.notEqual(topicPdfFileId(source), topicPdfFileId(source+'?v=2'));
  assert.match(topicPdfFileId(source), /^[a-zA-Z0-9._-]{1,36}$/);
});
test('disabled by default; invalid endpoint is rejected before secrets are sent', async () => {
  configure(); let calls = 0;
  const fetch = async () => {calls++; throw Error();};
  process.env.TOPIC_PDF_CACHE_ENABLED = 'false';
  assert.equal(await cachedTopicPdf(source,null,{fetch}),null);
  process.env.TOPIC_PDF_CACHE_ENABLED = 'true';
  process.env.TOPIC_PDF_APPWRITE_ENDPOINT = 'https://evil.example/v1';
  assert.equal(await cachedTopicPdf(source,null,{fetch}),null);
  assert.equal(calls,0);
});
test('serves a cache hit and forwards Range without executing a worker', async () => {
  configure(); let calls = 0;
  const fetch = async (_url, options) => { calls++; assert.equal(options.headers.Range,'bytes=0-99'); assert.equal(options.redirect,'error'); return new Response('PDF',{status:206,headers:{'content-range':'bytes 0-2/3','content-type':'application/pdf'}}); };
  const res = await cachedTopicPdf(source,'bytes=0-99',{fetch,claim:async()=>{throw Error('unexpected lock')}});
  assert.equal(res.status,206); assert.equal(calls,1);
});
test('cache miss performs one protected execution and retrieves the saved file', async () => {
  configure(); let calls=0, claimed=0, released=0;
  const id=topicPdfFileId(source);
  const fetch = async (url, options) => {
    calls++;
    if(calls===1) return new Response(null,{status:404});
    if(calls===2) {
      assert.match(String(url), /\/functions\/worker\/executions$/);
      const payload=JSON.parse(options.body);
      assert.equal(payload.headers['x-transfer-secret'],'x'.repeat(32));
      assert.equal(JSON.parse(payload.body).fileId,id);
      return Response.json({status:'completed',responseStatusCode:200,responseBody:JSON.stringify({ok:true,fileId:id})});
    }
    return new Response('%PDF',{status:200,headers:{'content-type':'application/pdf'}});
  };
  const res=await cachedTopicPdf(source,null,{fetch,claim:async()=>{claimed++;return true;},release:async()=>{released++;}});
  assert.equal(res.status,200); assert.equal(calls,3); assert.equal(claimed,1); assert.equal(released,1);
});
test('other requests do not execute a transfer while a lease is held', async () => {
  configure(); let calls=0;
  const res=await cachedTopicPdf(source,null,{fetch:async()=>{calls++; return new Response(null,{status:404});},claim:async()=>false});
  assert.equal(res,null); assert.equal(calls,1);
});
test('failed or timed-out executions retain the lease', async () => {
  configure(); let calls=0,released=0;
  const res=await cachedTopicPdf(source,null,{fetch:async()=>{calls++; if(calls===1)return new Response(null,{status:404}); throw Error('timeout');},claim:async()=>true,release:async()=>{released++;}});
  assert.equal(res,null); assert.equal(released,0);
});
test('rejects a successful non-PDF response from storage', async () => {
  configure(); let calls=0;
  const response=await cachedTopicPdf(source,null,{fetch:async()=>{calls++;return new Response('not a PDF',{status:200,headers:{'content-type':'text/html'}});},claim:async()=>{throw Error('must not claim')}});
  assert.equal(response,null); assert.equal(calls,1);
});
