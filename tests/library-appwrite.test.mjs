import test from 'node:test';
import assert from 'node:assert/strict';
import { LIBRARY_CHUNK_BYTES, libraryConfig, makeUploadTicket, readUploadTicket, uploadLibraryChunk, libraryAssetIdFromUrl, validLibraryAssetId } from '../src/lib/library-appwrite.ts';
const secret='x'.repeat(40);
function ticket(name='book.pdf', size=8, kind='book') {
  const token=makeUploadTicket('admin-1',{kind,name,size,type:'ignored'},secret);
  return {token, data:readUploadTicket(token,'admin-1',secret)};
}
test('tickets bind a unique Appwrite ID, role owner, type and size',()=>{
  const a=ticket(), b=ticket();
  assert.ok(a.data); assert.ok(validLibraryAssetId(a.data.id)); assert.notEqual(a.data.id,b.data.id);
  assert.equal(readUploadTicket(a.token,'other-user',secret),null);
  assert.equal(readUploadTicket(a.token+'x','admin-1',secret),null);
  assert.equal(readUploadTicket(a.token,'admin-1','wrong'),null);
  assert.throws(()=>ticket('book.exe')); assert.throws(()=>ticket('book.pdf',0));
  assert.throws(()=>ticket('cover.svg',5,'cover'));
  assert.equal(libraryAssetIdFromUrl(`/api/library/assets/${a.data.id}`),a.data.id);
  assert.equal(libraryAssetIdFromUrl(`/api/library/assets/${a.data.id}?x=1`),null);
  assert.equal(libraryAssetIdFromUrl('/api/library/assets/pdf-123'),null);
  assert.equal(libraryAssetIdFromUrl(`https://attacker.test/api/library/assets/${a.data.id}`),null);
});
test('requires the existing reader project, reader key and an approved endpoint',()=>{
 const previous={...process.env};
 try { Object.assign(process.env,{TOPIC_PDF_APPWRITE_ENDPOINT:'https://fra.cloud.appwrite.io/v1',TOPIC_PDF_APPWRITE_PROJECT:'project',TOPIC_PDF_APPWRITE_BUCKET:'bucket',TOPIC_PDF_APPWRITE_KEY:'secret-key',AUTH_SECRET:secret});
 assert.ok(libraryConfig()); delete process.env.TOPIC_PDF_APPWRITE_KEY; process.env.LIBRARY_APPWRITE_KEY='not-used'; assert.equal(libraryConfig(),null); process.env.TOPIC_PDF_APPWRITE_KEY='secret-key'; process.env.TOPIC_PDF_APPWRITE_ENDPOINT='https://attacker.invalid/v1'; assert.equal(libraryConfig(),null);
 } finally {process.env=previous;}
});
test('uploads small PDF privately with expected form and refuses spoofed content',async()=>{
 const t=ticket().data, bytes=new TextEncoder().encode('%PDF-123'); let calls=0;
 const config={endpoint:'https://fra.cloud.appwrite.io/v1',project:'project',bucket:'bucket',key:'private-key',secret};
 const fake=async(url, options)=>{ calls++; assert.equal(url,'https://fra.cloud.appwrite.io/v1/storage/buckets/bucket/files'); assert.equal(options.headers['X-Appwrite-Key'],'private-key'); assert.equal(options.headers['Content-Range'],undefined); assert.equal(options.body.get('fileId'),t.id); assert.equal(options.body.get('permissions[]'),null); assert.equal(options.body.get('file').type,'application/pdf'); return Response.json({$id:t.id}); };
 await uploadLibraryChunk(config,t,0,bytes,fake); assert.equal(calls,1);
 await assert.rejects(uploadLibraryChunk(config,t,0,new TextEncoder().encode('fakefake'),fake)); assert.equal(calls,1);
});
test('uploads multi-part content with correct content range and verifies completion',async()=>{
 const size=LIBRARY_CHUNK_BYTES+6, t=ticket('book.pdf',size).data, config={endpoint:'https://fra.cloud.appwrite.io/v1',project:'project',bucket:'bucket',key:'key',secret};
 const first=new Uint8Array(LIBRARY_CHUNK_BYTES); first.set(new TextEncoder().encode('%PDF-'));
 let calls=0; const fake=async(_url,options)=>{calls++; assert.equal(options.headers['Content-Range'], calls===1?`bytes 0-${LIBRARY_CHUNK_BYTES-1}/${size}`:`bytes ${LIBRARY_CHUNK_BYTES}-${size-1}/${size}`); assert.equal(options.headers['X-Appwrite-ID'],calls===1?undefined:t.id); return Response.json({$id:t.id,chunksUploaded:calls,chunksTotal:2});};
 await uploadLibraryChunk(config,t,0,first,fake); await uploadLibraryChunk(config,t,LIBRARY_CHUNK_BYTES,new Uint8Array(6),fake); assert.equal(calls,2);
 await assert.rejects(uploadLibraryChunk(config,t,1,new Uint8Array(6),fake));
 await assert.rejects(uploadLibraryChunk(config,t,LIBRARY_CHUNK_BYTES,new Uint8Array(6),async()=>Response.json({$id:t.id,chunksUploaded:1,chunksTotal:2})));
});
