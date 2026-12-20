import type { NamedSkill } from '@ensemus/application/ai-agent-skills';
import { ENGLISH, type Text } from '@/lib/text';

/** The exact skill versions an assistant names, in words. The text of a skill is on its own page. */
export function SkillList({ skills, t = ENGLISH }: { skills: readonly NamedSkill[]; t?: Text }) {
  if (!skills.length)
    return <p className="muted">{t('None. It has only its own instructions.')}</p>;
  return (
    <ul aria-label={t('Skills it follows')}>
      {skills.map((skill) => (
        <li key={skill.skillVersionId}>
          {!skill.displayName
            ? t('A skill that is no longer here')
            : skill.semver
              ? t('{skill}, version {version}', {
                  skill: skill.displayName,
                  version: skill.semver,
                })
              : t('{skill}, version unknown', { skill: skill.displayName })}
          {!skill.usable &&
            `. ${t('It can no longer be used, so this assistant cannot run with it.')}`}
        </li>
      ))}
    </ul>
  );
}
