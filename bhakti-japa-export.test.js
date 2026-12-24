const test=require('node:test');
const assert=require('node:assert/strict');
const {createHmac}=require('node:crypto');
const {signedJapaExport}=require('./bhakti-japa-export');
const config={secret:'test-secret-only-1234567890-1234567890',meetingId:'123',topic:'Daily Zoom Japa'};
const report={public_id:'a'.repeat(24),report_date:'24/12/2026',timezone:'Europe/London',zoom_meeting_id:'123',topic:'Test room'};
test('exports signed report with date and reported durations, without Zoom meeting identifiers',()=>{
 const value=signedJapaExport(report,[{participant_name:'Example',duration_minutes:60}],config);
 assert.equal(value.signature,createHmac('sha256',config.secret).update(value.payload).digest('hex'));
 const parsed=JSON.parse(Buffer.from(value.payload,'base64url').toString('utf8'));
 assert.deepEqual(parsed,{version:1,reportId:'a'.repeat(24),day:'2026-12-24',timezone:'Europe/London',participants:[{name:'Example',minutes:60}]});
});
test('requires configured Japa meeting and strong secret',()=>{
 assert.throws(()=>signedJapaExport({...report,zoom_meeting_id:'456'},[],config));
 assert.throws(()=>signedJapaExport(report,[],{...config,secret:''}));
 assert.throws(()=>signedJapaExport(report,[{participant_name:'Example',duration_minutes:-1}],config));
});
