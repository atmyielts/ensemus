import { describe, it, expect } from 'vitest';
import { loadBusinessConnectorRoutes, loadMcpServerRoute } from './business';
describe('operator business routes', () => {
  it('offers none by default, including an offline or Cloud deployment', () => {
    expect(loadBusinessConnectorRoutes({})).toEqual({});
    expect(loadBusinessConnectorRoutes({ ENSEMUS_MODE: 'cloud' })).toEqual({});
  });
  it.each(['byom', 'sovereign'])('takes only explicit routes in %s', (mode) => {
    expect(
      loadBusinessConnectorRoutes({
        ENSEMUS_MODE: mode,
        ENSEMUS_EGRESS_GATEWAY_CRM: ' crm-relay:2525 ',
        ENSEMUS_EGRESS_GATEWAY_ACCOUNTING: '127.0.0.1:1234',
      }),
    ).toEqual({ crm_http: 'crm-relay:2525', accounting_http: '127.0.0.1:1234' });
  });
  it('validates meeting notes as an independent, opt-in adapter route', () => {
    const env = { ENSEMUS_EGRESS_GATEWAY_MEETING_NOTES: 'egress-meeting-notes:2525' };
    expect(loadBusinessConnectorRoutes(env)).toEqual({
      meeting_notes_http: 'egress-meeting-notes:2525',
    });
    expect(() => loadBusinessConnectorRoutes({ ...env, ENSEMUS_MODE: 'cloud' })).toThrow(
      /require BYOM or Sovereign/,
    );
    expect(() =>
      loadBusinessConnectorRoutes({ ENSEMUS_EGRESS_GATEWAY_MEETING_NOTES: 'relay:2525/path' }),
    ).toThrow('Invalid ENSEMUS_EGRESS_GATEWAY_MEETING_NOTES');
  });
  it('takes one tool server, only with the name its certificate must carry, and never in Cloud', () => {
    const env = {
      ENSEMUS_EGRESS_GATEWAY_MCP: 'egress-mcp:2525',
      ENSEMUS_MCP_TLS_NAME: 'Tools.example.invalid',
    };
    expect(loadMcpServerRoute({})).toBeNull();
    expect(loadMcpServerRoute(env)).toEqual({
      address: 'egress-mcp:2525',
      tlsName: 'tools.example.invalid',
    });
    for (const name of ['', 'https://tools.example.invalid', 'tools.example.invalid:443', 'a b'])
      expect(() => loadMcpServerRoute({ ...env, ENSEMUS_MCP_TLS_NAME: name })).toThrow(
        /ENSEMUS_MCP_TLS_NAME/,
      );
    expect(() => loadMcpServerRoute({ ...env, ENSEMUS_MODE: 'cloud' })).toThrow(
      /require BYOM or Sovereign/,
    );
  });
  it('refuses Cloud adapter routing until the multi-tenant route contract exists', () => {
    expect(() =>
      loadBusinessConnectorRoutes({
        ENSEMUS_MODE: 'cloud',
        ENSEMUS_EGRESS_GATEWAY_CRM: 'crm-relay:2525',
      }),
    ).toThrow(/require BYOM or Sovereign/);
  });
  it.each([
    'relay',
    'relay:0',
    'relay:65536',
    'user:generated-password@relay:2525',
    'relay:2525/path',
    'relay:2525?token=generated-secret',
    'relay:2525#fragment',
    'http://relay:2525',
  ])('refuses malformed or credential-bearing route %s without echoing it', (address) => {
    let error: unknown;
    try {
      loadBusinessConnectorRoutes({ ENSEMUS_EGRESS_GATEWAY_CRM: address });
    } catch (e) {
      error = e;
    }
    expect(error).toMatchObject({ message: 'Invalid ENSEMUS_EGRESS_GATEWAY_CRM' });
  });
});
