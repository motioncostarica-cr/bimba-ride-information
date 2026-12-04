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
