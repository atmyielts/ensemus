// Temporal is on several networks and listens on all of them. The image then announces whichever is
// listed first unless told, so a restart could leave it trying to join its own old address.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { repoRoot } from '../helpers/stack';

type Service = {
  networks?: Record<string, { ipv4_address?: string } | null>;
  environment?: Record<string, string>;
};
const folder = join(repoRoot, 'infrastructure/compose');
const { temporal } = (
  parse(readFileSync(join(folder, 'compose.yaml'), 'utf8')) as { services: { temporal: Service } }
).services;

describe('the address Temporal announces', () => {
  it('is its own fixed address, so it is the same after a restart', () => {
    const fixed = temporal.networks?.temporal?.ipv4_address;
    expect(fixed).toMatch(/\.3\.10$/);
    expect(temporal.environment?.BIND_ON_IP).toBe('0.0.0.0');
    expect(temporal.environment?.TEMPORAL_BROADCAST_ADDRESS).toBe(fixed);
  });

  it('is not changed by any overlay', () => {
    const overlays = readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter((name) =>
      /compose\.[\w.-]+\.yaml$/.test(name),
    );
    expect(overlays.length).toBeGreaterThan(2);
    for (const name of overlays) {
      const text = readFileSync(join(folder, name), 'utf8');
      expect(text, name).not.toMatch(/TEMPORAL_BROADCAST_ADDRESS|BIND_ON_IP/);
    }
  });
});
