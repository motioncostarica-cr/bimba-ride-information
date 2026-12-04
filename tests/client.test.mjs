import test from 'node:test';import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {BimbaClient} from '../index.js';
test('SDK selects the official read-only tool and preserves parking cursors',async t=>{
 const original=globalThis.fetch;t.after(()=>{globalThis.fetch=original});let request;
 globalThis.fetch=async(url,options)=>{request={url,options};return{ok:true,json:async()=>({stations:[],nextCursor:null})}};
 await new BimbaClient().parking({query:'Carmen',limit:5,cursor:'token'});
 assert.equal(request.url.origin,'https://gobimba.com');assert.equal(request.url.pathname,'/api/v1/agent/');assert.equal(request.url.searchParams.get('tool'),'find_bimba_parking');assert.equal(request.url.searchParams.get('cursor'),'token');assert.equal(request.options.headers.Accept,'application/json');assert.ok(request.options.signal);
});
test('unsupported actions never make a network request',async t=>{
 const original=globalThis.fetch;t.after(()=>{globalThis.fetch=original});globalThis.fetch=async()=>{throw Error('Network should not be called')};
 await assert.rejects(()=>new BimbaClient().call('unlock_vehicle'),/Unsupported/);
});
test('HTTP errors retain actionable status and stable code',async t=>{
 const original=globalThis.fetch;t.after(()=>{globalThis.fetch=original});globalThis.fetch=async()=>({ok:false,status:429,json:async()=>({message:'Retry later',code:'BIMBA_API_429'})});
 await assert.rejects(()=>new BimbaClient().service(),error=>error.status===429&&error.code==='BIMBA_API_429'&&error.message==='Retry later');
});
test('bundled CLI identifies its version and provides help without dependencies',()=>{
 const version=spawnSync(process.execPath,['dist/bimba-info.mjs','--version'],{encoding:'utf8'});assert.equal(version.status,0);assert.equal(version.stdout.trim(),'bimba-info 1.1.1');
 const help=spawnSync(process.execPath,['dist/bimba-info.mjs','--help'],{encoding:'utf8'});assert.equal(help.status,0);assert.match(help.stdout,/parking \[station name\]/);
});
test('bundled CLI rejects ambiguous or unsupported commands before calling the service',()=>{
 for(const args of [['unlock'],['pricing','10','extra'],['service','extra']]){const result=spawnSync(process.execPath,['dist/bimba-info.mjs',...args],{encoding:'utf8'});assert.equal(result.status,1);assert.ok(result.stderr.trim());}
});

test("standalone SDK import does not run the CLI",()=>{const result=spawnSync(process.execPath,["--input-type=module","-e", "import {BimbaClient} from './dist/bimba-info.mjs'; if(typeof BimbaClient!=='function')process.exit(1)"],{encoding:"utf8"});assert.equal(result.status,0);assert.equal(result.stdout,"");assert.equal(result.stderr,"");});
