import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { DiagnosticsView } from '../../../src/views/DiagnosticsView';
import { CANONICAL_HOOT65_GAMES } from '../../../src/analytics/diagnostics';
import { StoredGame } from '../../../src/types/db';
import seedGamesRaw from '../../../src/data/seed_hoot65_games.json';

const seedGames = seedGamesRaw as unknown as StoredGame[];

const render = () => renderToString(<DiagnosticsView games={CANONICAL_HOOT65_GAMES} />).replace(/<!-- -->/g, '');

/** The markup of one pattern card only, bounded at the next card so a neighbour cannot satisfy an assertion. */
const patternCard = (html: string, id: string): string => {
  const start = html.indexOf(`data-pattern="${id}"`);
  expect(start).toBeGreaterThan(-1);
  const rest = html.slice(start);
  const next = rest.indexOf('data-pattern=', 1);
  return next > 0 ? rest.slice(0, next) : rest;
};

describe('DiagnosticsView Component', () => {
  it('renders without crashing and displays hoot65 diagnostic banner', () => {
    const html = render();

    expect(html).toContain('hoot65');
    expect(html).toContain('>Insights<');
    expect(html).toContain('data-stat="white-score"');
    expect(html).toContain('data-stat="black-score"');
    expect(html).toContain('draws count half');
    // Exactly the fixture games, nothing injected
    expect(html).toContain(`data-stat="games-analyzed">${CANONICAL_HOOT65_GAMES.length}<`);
  });

  it('displays the White Scandinavian 2.e5?! leak and citations', () => {
    const html = render();

    expect(html).toContain('185031553576');
    expect(html).toContain('185035281692');
    expect(html).toContain('e5?!');
    expect(html).toContain('exd5!');
    expect(html).toContain('Scandinavian');
  });

  it('displays the Black early-queen leak citations and measured impact instead of a constant', () => {
    const html = render();

    expect(html).toContain('171894388406');
    expect(html).toContain('185129553252');
    expect(html).toContain('Qb6?!');
    expect(html).toContain('Score impact:');
    expect(html).not.toContain('+1.20');
    expect(html).not.toContain('-0.80');
    expect(html).toContain('Caro-Kann');
  });

  it('shows the ...Bg4 pattern as measured information on the archive, and as a leak only where it cost points', () => {
    // Whole archive: the ...Bg4 games scored better than the other Black games
    const archiveHtml = renderToString(<DiagnosticsView games={seedGames} />).replace(/<!-- -->/g, '');
    const archiveCard = patternCard(archiveHtml, 'black-bg4-chase');
    expect(archiveCard).toContain('Bg4');
    expect(archiveCard).toContain('not costing points so far');
    expect(archiveCard).toContain('>info<');
    expect(archiveCard).not.toContain('>leak<');

    // Fixtures: the single chased game was lost, so the same pattern is reported as a leak with its measured cost
    const fixtureCard = patternCard(render(), 'black-bg4-chase');
    expect(fixtureCard).toContain('>leak<');
    expect(fixtureCard).not.toContain('>info<');
  });

  it('says plainly when a pattern has no comparison group instead of claiming it costs nothing', () => {
    const lone = CANONICAL_HOOT65_GAMES.filter((g) => g.id === '169098759508');
    const html = renderToString(<DiagnosticsView games={lone} />).replace(/<!-- -->/g, '');
    const card = patternCard(html, 'black-bg4-chase');
    expect(card).toContain('no other black games to compare against yet');
    expect(card).not.toContain('not costing points so far');
    expect(card).not.toContain('in your other'); // no comparison score is printed for an empty comparison group
    expect(card).toContain('1</span> games, score'); // the one lost game still shows its own (0.0%) score

    // An inferior-by-theory habit stays a leak, but its impact reads n/a rather than a made-up number
    const scandis = CANONICAL_HOOT65_GAMES.filter((g) =>
      ['185031553576', '185035281692', '184582182704', '171000270176'].includes(g.id)
    );
    const scandiHtml = renderToString(<DiagnosticsView games={scandis} />).replace(/<!-- -->/g, '');
    expect(scandiHtml).toContain('Score impact: n/a');
    expect(scandiHtml).toContain('no other white games to compare against yet');
  });

  it('lists where the games left the repertoire, with the book move, grouped by position', () => {
    const html = render();
    const section = html.slice(html.indexOf('data-section="repertoire-leaks"'));
    expect(section).toContain('Where you leave the repertoire');
    // The four Scandinavian 2.e5?! games are one leak: ply 3, e5 instead of exd5
    expect(section).toContain('data-repertoire-leak="e5"');
    expect(section).toContain('Ply 3: e5?!');
    expect(section).toContain('exd5!');
    expect(section).toContain('4 games as white');
  });

  it('offers the five sections by their short names, leaks first', () => {
    const html = render();
    expect([...html.matchAll(/data-diag-tab="(\w+)"/g)].map((m) => m[1])).toEqual(['leaks', 'mistakes', 'clock', 'openings', 'repertoires']);
  });

  it('lists the first leaks only, with the rest behind "Show all"', () => {
    const shown = [...render().matchAll(/data-leak-game=/g)].length;
    expect(shown).toBeLessThanOrEqual(8);
    expect(shown).toBeGreaterThan(0);
  });

  it('renders the shared 2D chessboard for the decision point with played and better-move arrows', () => {
    const html = render();

    expect(html).toContain('Decision Point Board');
    expect(html).toContain('data-board="decision-point"');
    expect(html).toContain('data-square="e4"');
    expect(html).toContain('data-overlay="cues"');
    // The first leak is the Scandinavian 2.e5 (red) with 2.exd5 (green)
    expect(html).toContain('data-arrow="e4e5"');
    expect(html).toContain('data-arrow="e4d5"');
    expect(html).toContain('>8<');
    expect(html).toContain('>a<');
    expect(html).toContain('>h<');
  });
});
