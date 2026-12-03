import { HeartHandshake, Info, Megaphone, NotebookPen } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

import { listNotesPageFor } from '../lib/data/index.js';
import { currentPerson } from '../lib/data/person.js';
import { getLocale, t } from '../lib/i18n/index.js';
import { exampleFundraiser } from '../lib/stellar/example-data.ts';
import { loadDeployment, loadSettings } from '../lib/stellar/server.ts';

import { exampleFigures } from './fundraiser-view.ts';
import { LiveProgress } from './live-progress.tsx';
import { NoteForm } from './note-form.jsx';
import { PrintButton } from './print-button.jsx';
import { ProgressFigures } from './progress-figures.tsx';
import { WalletPanel } from './wallet-panel.tsx';

/**
 * The first page: a fundraiser on Stellar's test network, and below it the
 * notes the rest of this app is built on. Its shapes come from the `fund-look`
 * class (`app/fundraiser-look.css`).
 *
 * `data-tellop-app-marker` is what Tellop's health probe looks for: a page that
 * renders it has really mounted, which is the difference between "ready" and the
 * white-screen state. Keep it on the outermost
 * element of the first page.
 *
 * The fundraiser. Its story is example content (`lib/stellar/example-data.ts`).
 * Its numbers depend on whether it has been published: Tellop writes
 * `stellar/deployment.json` when the person publishes it, so this page reads
 * that file on every request (never imports it: it is not there until then).
 * Until it is there, the numbers are an example, labelled as one; after, they
 * are read from Stellar's test network by the browser (`live-progress.tsx`).
 * Nothing on this page asks the network for anything before that.
 *
 * The notes read through `lib/data/` are those of the person using the app,
 * `currentPerson()`, like every read in this app, and `note-form.jsx` stays
 * reached from this page.
 *
 * Every piece here comes from the component kit under `components/ui/`, which
 * names no colour, corner or face of its own: they are written in the names
 * `app/tokens.css` and `app/fonts.css` define, so changing the look changes them
 * and nothing here has to be touched.
 */
export const dynamic = 'force-dynamic';

type NotesPage = {
  readonly notes: readonly { readonly id: number; readonly body: string }[];
  readonly nextCursor: number | null;
};

/**
 * `listNotesPageFor` as it really behaves. It is JavaScript, and TypeScript reads
 * its `cursor = null` as "only ever null", so this says what it takes and
 * answers: an owner, and a note to page back from or `null`.
 */
const listNotesPage = listNotesPageFor as (ownerId: string, cursor: number | null) => Promise<NotesPage>;

export default async function Page({
  searchParams,
}: {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = getLocale();
  const person = await currentPerson();
  const before = (await searchParams)?.before;
  const cursor = typeof before === 'string' && /^[1-9][0-9]*$/u.test(before) && Number.isSafeInteger(Number(before)) ? Number(before) : null;
  const [{ notes, nextCursor }, deployment, settings] = await Promise.all([
    listNotesPage(person.id, cursor),
    loadDeployment(),
    loadSettings(),
  ]);
  const contractId = deployment.published ? deployment.contractId : null;
  const example = exampleFundraiser(locale);

  return (
    <main className="starting-page fund-look print-page" data-tellop-app-marker="ok">
      <header className="fund-top">
        <div className="fund-brand">
          <span aria-hidden="true" className="fund-brand-mark">
            <HeartHandshake />
          </span>
          <div>
            <h1>{t('app.title', locale)}</h1>
            <p className="tagline">{t('app.tagline', locale)}</p>
          </div>
        </div>
        <Badge className="fund-net" variant="outline">
          {t('stellar.testNetwork', locale)}
        </Badge>
      </header>

      <section aria-labelledby="fundraiser-title" className="fund-grid">
        <div className="fund-story">
          <h2 className="fund-headline" id="fundraiser-title">
            {example.title}
          </h2>
          <p className="fund-lead">{example.story}</p>
          <p className="fund-test-note">
            <Info aria-hidden="true" />
            {t('stellar.testMoneyOnly', locale)}
          </p>
        </div>

        <div className="fund-side">
          <Card>
            <CardHeader>
              <CardTitle>{t('fundraiser.progressTitle', locale)}</CardTitle>
              <CardAction>
                <Badge data-fund-tone={contractId === null ? 'waiting' : 'open'} variant="secondary">
                  {contractId === null ? t('fundraiser.exampleBadge', locale) : t('fundraiser.publishedBadge', locale)}
                </Badge>
              </CardAction>
              {contractId === null ? <CardDescription>{t('fundraiser.exampleNote', locale)}</CardDescription> : null}
            </CardHeader>
            <CardContent>
              {contractId === null ? (
                <ProgressFigures figures={exampleFigures(settings, locale)} locale={locale} tone="waiting" />
              ) : (
                <LiveProgress contractId={contractId} locale={locale} />
              )}
            </CardContent>
          </Card>

          <WalletPanel contractId={contractId} locale={locale} />
        </div>

        <Card className="fund-updates">
          <CardHeader>
            <CardTitle>
              <Megaphone aria-hidden="true" />
              {t('fundraiser.updatesTitle', locale)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="fund-timeline">
              {example.updates.map((update) => (
                <li key={update.when}>
                  <span className="fund-when">{update.when}</span>
                  <span className="fund-what">{update.text}</span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </section>

      <section className="fund-notes">
        <Card>
          <CardHeader>
            <CardTitle>
              <NotebookPen aria-hidden="true" />
              {person.name === null ? t('notes.headingYours', locale) : t('notes.headingFor', locale, { name: person.name })}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {notes.length === 0 ? (
              <p className="empty">{t('notes.empty', locale)}</p>
            ) : (
              <ul className="notes">
                {notes.map((note) => (
                  <li key={note.id}>{note.body}</li>
                ))}
              </ul>
            )}
            {nextCursor !== null ? (
              <a className="fund-older" href={`/?before=${nextCursor}`}>
                {t('notes.older', locale)}
              </a>
            ) : null}
            <NoteForm locale={locale} />
          </CardContent>
        </Card>
        <div className="fund-foot">
          <PrintButton locale={locale} />
        </div>
      </section>
    </main>
  );
}
