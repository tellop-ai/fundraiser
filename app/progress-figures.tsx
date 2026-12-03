import { CalendarDays, Flag, Target } from 'lucide-react';

import { Progress, ProgressLabel, ProgressValue } from '@/components/ui/progress';

import { t } from '../lib/i18n/index.js';
import type { Locale } from '../lib/i18n/index.js';

import type { FundraiserTone } from './fundraiser-tone.ts';
import type { FundraiserFigures } from './fundraiser-view.ts';

/**
 * The fundraiser's numbers: what was raised, large; the bar toward the goal;
 * then the goal, the last day and where it stands. `tone` is what the look
 * colours the bar and the status by (`app/fundraiser-look.css`).
 */
export function ProgressFigures({
  figures,
  locale,
  tone,
}: {
  readonly figures: FundraiserFigures;
  readonly locale: Locale;
  readonly tone: FundraiserTone;
}) {
  return (
    <div className="fund-figures" data-fund-tone={tone}>
      <p className="fund-raised m-0">
        <span className="fund-raised-label">{t('fundraiser.raised', locale)}</span>
        <span className="fund-raised-value">{figures.raised}</span>
      </p>
      <Progress value={figures.percent} locale={locale}>
        <ProgressLabel>{t('fundraiser.progressLabel', locale)}</ProgressLabel>
        <ProgressValue />
      </Progress>
      <dl className="fund-facts">
        <div className="fund-fact">
          <dt>
            <Target aria-hidden="true" />
            {t('fundraiser.goal', locale)}
          </dt>
          <dd>{figures.goal}</dd>
        </div>
        {figures.endsOn === null ? null : (
          <div className="fund-fact">
            <dt>
              <CalendarDays aria-hidden="true" />
              {t('fundraiser.endsOn', locale)}
            </dt>
            <dd>{figures.endsOn}</dd>
          </div>
        )}
        <div className="fund-fact fund-fact-wide">
          <dt>
            <Flag aria-hidden="true" />
            {t('fundraiser.status', locale)}
          </dt>
          <dd>
            <span className="fund-status">{figures.status}</span>
          </dd>
        </div>
      </dl>
    </div>
  );
}
