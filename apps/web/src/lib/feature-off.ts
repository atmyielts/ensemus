// Why something is off, and who can turn it on (UX-11). Two reasons, because two different people fix
// them: the server's own setting, and the company's plan.
import { ENGLISH, type Text } from './text';

export type FeatureOff = 'not_turned_on' | 'not_in_plan';

/** Two plain sentences that start with the thing, such as "Adding packages", marked with phrase() where it is given. */
export const featureOffWords = (what: string, reason: FeatureOff, t: Text = ENGLISH) =>
  reason === 'not_turned_on'
    ? t('{what} isn’t turned on here. Whoever runs Ensemus for you can turn it on.', {
        what: t(what),
      })
    : t(
        '{what} isn’t part of your company’s plan. An owner can change the plan under Account and support.',
        { what: t(what) },
      );

/** Whole areas a menu leaves out while they are off. Their pages still answer, and say why. */
export type HiddenArea = 'skills' | 'connections';
