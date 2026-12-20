import { describe, expect, it } from 'vitest';
import { parseAlertRoutes, routedFetch } from './routed-fetch';

describe('alert routes', () => {
  it('reads one gateway per outside host', () => {
    const routes = parseAlertRoutes(
      'api.telegram.org=egress-telegram:2525, fcm.googleapis.com=egress-push-fcm:2525',
    );
    expect([...routes.entries()]).toEqual([
      ['api.telegram.org', { host: 'egress-telegram', port: 2525 }],
      ['fcm.googleapis.com', { host: 'egress-push-fcm', port: 2525 }],
    ]);
  });

  it('refuses anything that is not a host and a gateway', () => {
    for (const value of ['', 'api.telegram.org', 'https://x=y:1', 'a=b:0', 'a=b:99999'])
      expect(() => parseAlertRoutes(value)).toThrow('ALERT_ROUTE_INVALID');
  });

  it('never calls a host with no route', async () => {
    const fetch = routedFetch(parseAlertRoutes('api.telegram.org=egress-telegram:2525'));
    await expect(fetch('https://169.254.169.254/latest', { method: 'POST' })).rejects.toThrow(
      'ALERT_ROUTE_MISSING',
    );
    await expect(fetch('http://api.telegram.org/x', { method: 'POST' })).rejects.toThrow(
      'ALERT_ROUTE_MISSING',
    );
    await expect(fetch('https://api.telegram.org:8443/x', { method: 'POST' })).rejects.toThrow(
      'ALERT_ROUTE_MISSING',
    );
  });
});
