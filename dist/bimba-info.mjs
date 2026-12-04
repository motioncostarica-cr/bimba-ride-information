#!/usr/bin/env node
import {pathToFileURL} from 'node:url';
/** Read-only Bimba service client. No account, payment or vehicle controls. */
export class BimbaClient {
  async call(tool, args = {}) {
    if (!['get_bimba_service','get_bimba_pricing','find_bimba_parking','get_bimba_ride_steps'].includes(tool)) throw new Error('Unsupported public information tool');
    const url = new URL('https://gobimba.com/api/v1/agent/');
    url.searchParams.set('tool', tool);
    for (const [key,value] of Object.entries(args)) url.searchParams.set(key,String(value));
    const response = await fetch(url, {signal:AbortSignal.timeout(10000),headers:{Accept:'application/json'}});
    const body = await response.json();
    if (!response.ok) throw Object.assign(new Error(body.message || body.detail || 'Bimba information unavailable'),{status:response.status,code:body.code});
    return body;
  }
  service() { return this.call('get_bimba_service'); }
  pricing(minutes) { return this.call('get_bimba_pricing', minutes === undefined ? {} : {minutes}); }
  parking(args = {}) { return this.call('find_bimba_parking',args); }
  rideSteps() { return this.call('get_bimba_ride_steps'); }
}

if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url){
const version='1.1.1';
const [command,...rest]=process.argv.slice(2);
const usage='Usage: bimba-info service | pricing [minutes] | parking [station name] | steps';
if(command==='--version'||command==='-v') console.log(`bimba-info ${version}`);
else if(!command||command==='--help'||command==='-h') console.log(`Bimba public information CLI ${version}\n${usage}`);
else if(!['service','pricing','parking','steps'].includes(command)){console.error(usage);process.exitCode=1;}
else {
 try {
  if(command==='pricing'&&rest.length>1)throw new Error('Pricing accepts one optional minutes argument.');
  if((command==='service'||command==='steps')&&rest.length)throw new Error(`${command} accepts no arguments.`);
  const client=new BimbaClient();
  const result=await(command==='service'?client.service():command==='pricing'?client.pricing(rest.length?Number(rest[0]):undefined):command==='parking'?client.parking(rest.length?{query:rest.join(' ')}:{}):client.rideSteps());
  console.log(JSON.stringify(result,null,2));
 }catch(error){console.error(error.message);process.exitCode=1;}
}

}
