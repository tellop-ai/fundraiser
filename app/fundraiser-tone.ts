import type { PublishedReading } from './fundraiser-view.ts';

/** Where the fundraiser stands, as the one word the look colours by. */
export type FundraiserTone = 'waiting' | 'open' | 'paused' | 'reached' | 'ended';

export function toneOf(reading: PublishedReading): FundraiserTone {
  if (reading.state === 'running') return reading.paused ? 'paused' : 'open';
  if (reading.state === 'succeeded') return 'reached';
  return 'ended';
}
