#!/usr/bin/env node
import {BimbaClient} from './index.js';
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
