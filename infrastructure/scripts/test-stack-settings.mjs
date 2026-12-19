/** Destructive rehearsal cleanup must never inherit a site's ordinary Compose project. */
function disposableProject(configured, gate, name, pid) {
  const project = configured ?? `ensemus-${gate}-${pid}`;
  if (!new RegExp(`^ensemus-(?:(?:m[0-9]+-)?${gate}|gates|ci)(?:-[a-z0-9]+)*$`).test(project)) {
    throw new Error(
      `${name} requires an explicitly disposable ensemus ${gate}/gates/ci project. No cleanup was performed.`,
    );
  }
  return project;
}

/** The air-gap gate removes its project's volumes before and after it runs. */
export const disposableAirgapProject = (configured, pid = process.pid) =>
  disposableProject(configured, 'airgap', 'Air-gap rehearsal', pid);

/** The parity gate removes its project's volumes before, between and after its three rounds. */
export const disposableParityProject = (configured, pid = process.pid) =>
  disposableProject(configured, 'parity', 'Mode parity', pid);

/** Scan and sign the images actually built for this rehearsal, including isolated image namespaces. */
export function releaseImages(env = process.env) {
  return {
    web: env.ENSEMUS_WEB_IMAGE?.trim() || 'ensemus/web:local',
    worker: env.ENSEMUS_WORKER_IMAGE?.trim() || 'ensemus/worker:local',
  };
}
