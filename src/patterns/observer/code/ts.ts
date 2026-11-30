import type { CodeSet } from '@/types/pattern'

/*
 * Conventions (see CLAUDE.md):
 *   // {{key}}        → translated comment from content.<lang>.ts → codeComments[key]
 *   // @step:a,b      → this line lights up while visual step a or b runs (stripped on display)
 * toOvers(balls) ("14.3"), showOnPhone(), sendSms(), scrollTicker() and post() are left undeclared to keep
 * the snippets small.
 */

const main = `
// {{score}}
interface Score { readonly runs: number; readonly wickets: number; readonly overs: string; readonly last: string; }

// {{observer}}
interface ScoreObserver {
  update(score: Score): void;
}

// {{subject}}
interface ScoreFeed {
  subscribe(o: ScoreObserver): void;
  unsubscribe(o: ScoreObserver): void;
  notify(): void;
}

// {{concreteSubject}}
class Match implements ScoreFeed {
  private observers: ScoreObserver[] = []; // {{list}} // @step:list
  private runs = 0; private wickets = 0; private balls = 0; private last = '';

  subscribe(o: ScoreObserver): void { this.observers.push(o); } // @step:subscribe
  unsubscribe(o: ScoreObserver): void { this.observers = this.observers.filter((x) => x !== o); } // @step:unsubscribe

  recordBall(runs: number, out = false): void {
    this.balls++; this.runs += runs; if (out) this.wickets++; // {{stateChanges}} // @step:score
    this.last = out ? 'W' : String(runs); // @step:score
    this.notify(); // {{thenTell}} // @step:notify
  }

  notify(): void {
    const s: Score = { runs: this.runs, wickets: this.wickets, overs: toOvers(this.balls), last: this.last };
    for (const o of this.observers) o.update(s); // {{fanOut}} // @step:notify
  }
}

// {{concreteObservers}}
class ScoreApp implements ScoreObserver {
  update(s: Score): void { showOnPhone('Mirpur ' + s.runs + '/' + s.wickets + ' (' + s.overs + ')'); } // @step:update-app
}
class SmsAlert implements ScoreObserver {
  constructor(private readonly phone: string) {}
  update(s: Score): void { sendSms(this.phone, s.last + '! Mirpur ' + s.runs + '/' + s.wickets); } // {{twoTaka}} // @step:update-sms
}
class TvTicker implements ScoreObserver {
  update(s: Score): void { scrollTicker('MIRPUR ' + s.runs + '/' + s.wickets + ' · ' + s.overs + ' OV'); } // @step:update-tv
}

// {{client}}
const match = new Match();
const app = new ScoreApp(), sms = new SmsAlert('Rahim'), tv = new TvTicker();
match.subscribe(app); match.subscribe(tv); // {{startSubs}}
match.recordBall(6); // {{scorerTaps}} // @step:ball,end
match.subscribe(sms); // {{rahimJoins}} // @step:subscribe
match.unsubscribe(sms); // {{rahimLeaves}} // @step:unsubscribe
`

const without = `
// {{withoutIntro}}
class Match {
  private app = new ScoreApp(); // {{knowsEvery}} // @step:l1-fields
  private sms = new SmsAlert('Rahim'); // @step:l1-fields
  private tv = new TvTicker(); // @step:l1-fields
  private runs = 0; private wickets = 0; private balls = 0;

  recordBall(runs: number, out = false): void {
    this.balls++; this.runs += runs; if (out) this.wickets++; // @step:l1-score
    const s = { runs: this.runs, wickets: this.wickets, overs: toOvers(this.balls) };
    this.app.show(s); // {{hardCoded}} // @step:l1-app
    this.sms.send(s); // {{rahimPays}} // @step:l1-sms
    this.tv.scroll(s); // {{forgetOne}} // @step:l1-tv
  }
}

match.recordBall(4); // {{scorerTaps}} // @step:l1-call
// {{withoutNext}}
`

const withPattern = `
// {{withAdd}}
class PagePoster implements ScoreObserver { // {{newClass}} // @step:build-iface
  constructor(private readonly page: string) {}

  update(s: Score): void { // @step:build-iface
    if (s.last !== '6' && s.last !== 'W') return; // {{ownFilter}} // @step:w-skip
    post(this.page, s.last + '! Mirpur ' + s.runs + '/' + s.wickets); // @step:w-post
  }
}

class Match implements ScoreFeed { /* … */ } // {{matchSame}} // @step:build-same,w-match
class ScoreApp implements ScoreObserver { /* … */ } // {{othersSame}} // @step:w-update
class TvTicker implements ScoreObserver { /* … */ } // @step:w-update

const page = new PagePoster('Para Cricket BD');
match.subscribe(page); // {{oneLine}} // @step:w-subscribe
match.recordBall(0, true); // {{wicketBall}} // @step:w-ball
// {{withZero}}
`

export const ts: CodeSet = {
  main: { filename: 'live-score.ts', source: main },
  without: { filename: 'live-score-without-observer.ts', source: without },
  with: { filename: 'page-poster.ts', source: withPattern },
}
