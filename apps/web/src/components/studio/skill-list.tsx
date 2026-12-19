import type { NamedSkill } from '@ensemus/application/ai-agent-skills';

/** The exact skill versions an assistant names, in words. The text of a skill is on its own page. */
export function SkillList({ skills }: { skills: readonly NamedSkill[] }) {
  if (!skills.length) return <p className="muted">None. It has only its own instructions.</p>;
  return (
    <ul aria-label="Skills it follows">
      {skills.map((skill) => (
        <li key={skill.skillVersionId}>
          {skill.displayName
            ? `${skill.displayName}, version ${skill.semver ?? 'unknown'}`
            : 'A skill that is no longer here'}
          {!skill.usable && '. It can no longer be used, so this assistant cannot run with it.'}
        </li>
      ))}
    </ul>
  );
}
