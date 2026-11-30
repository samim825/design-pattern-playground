import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.
// PHP ships SplSubject / SplObserver; our own small interfaces are shown so the score type stays explicit.

const main = `<?php
// {{score}}
final readonly class Score
{
    public function __construct(public int $runs, public int $wickets, public string $overs, public string $last) {}
}

// {{observer}}
interface ScoreObserver
{
    public function update(Score $score): void;
}

// {{subject}}
interface ScoreFeed
{
    public function subscribe(ScoreObserver $o): void;
    public function unsubscribe(ScoreObserver $o): void;
    public function notify(): void;
}

// {{concreteSubject}}
final class Match implements ScoreFeed
{
    private array $observers = []; // {{list}} // @step:list
    private int $runs = 0, $wickets = 0, $balls = 0;
    private string $last = '';

    public function subscribe(ScoreObserver $o): void { $this->observers[] = $o; } // @step:subscribe
    public function unsubscribe(ScoreObserver $o): void { $this->observers = array_filter($this->observers, fn($x) => $x !== $o); } // @step:unsubscribe

    public function recordBall(int $runs, bool $out = false): void
    {
        $this->balls++; $this->runs += $runs; if ($out) $this->wickets++; // {{stateChanges}} // @step:score
        $this->last = $out ? 'W' : (string) $runs; // @step:score
        $this->notify(); // {{thenTell}} // @step:notify
    }

    public function notify(): void
    {
        $s = new Score($this->runs, $this->wickets, toOvers($this->balls), $this->last);
        foreach ($this->observers as $o) $o->update($s); // {{fanOut}} // @step:notify
    }
}

// {{concreteObservers}}
final class ScoreApp implements ScoreObserver
{
    public function update(Score $s): void { showOnPhone("Mirpur {$s->runs}/{$s->wickets} ({$s->overs})"); } // @step:update-app
}
final class SmsAlert implements ScoreObserver
{
    public function __construct(private string $phone) {}
    public function update(Score $s): void { sendSms($this->phone, "{$s->last}! Mirpur {$s->runs}/{$s->wickets}"); } // {{twoTaka}} // @step:update-sms
}
final class TvTicker implements ScoreObserver
{
    public function update(Score $s): void { scrollTicker("MIRPUR {$s->runs}/{$s->wickets} · {$s->overs} OV"); } // @step:update-tv
}

// {{client}}
$match = new Match();
[$app, $sms, $tv] = [new ScoreApp(), new SmsAlert('Rahim'), new TvTicker()];
$match->subscribe($app); $match->subscribe($tv); // {{startSubs}}
$match->recordBall(6); // {{scorerTaps}} // @step:ball,end
$match->subscribe($sms); // {{rahimJoins}} // @step:subscribe
$match->unsubscribe($sms); // {{rahimLeaves}} // @step:unsubscribe
`

const without = `<?php
// {{withoutIntro}}
final class Match
{
    private ScoreApp $app; // {{knowsEvery}} // @step:l1-fields
    private SmsAlert $sms; // @step:l1-fields
    private TvTicker $tv; // @step:l1-fields
    private int $runs = 0, $wickets = 0, $balls = 0;

    public function recordBall(int $runs, bool $out = false): void
    {
        $this->balls++; $this->runs += $runs; if ($out) $this->wickets++; // @step:l1-score
        $s = [$this->runs, $this->wickets, toOvers($this->balls)];
        $this->app->show($s); // {{hardCoded}} // @step:l1-app
        $this->sms->send($s); // {{rahimPays}} // @step:l1-sms
        $this->tv->scroll($s); // {{forgetOne}} // @step:l1-tv
    }
}

$match->recordBall(4); // {{scorerTaps}} // @step:l1-call
// {{withoutNext}}
`

const withPattern = `<?php
// {{withAdd}}
final class PagePoster implements ScoreObserver // {{newClass}} // @step:build-iface
{
    public function __construct(private string $page) {}

    public function update(Score $s): void // @step:build-iface
    {
        if ($s->last !== '6' && $s->last !== 'W') return; // {{ownFilter}} // @step:w-skip
        post($this->page, "{$s->last}! Mirpur {$s->runs}/{$s->wickets}"); // @step:w-post
    }
}

final class Match implements ScoreFeed { /* … */ } // {{matchSame}} // @step:build-same,w-match
final class ScoreApp implements ScoreObserver { /* … */ } // {{othersSame}} // @step:w-update
final class TvTicker implements ScoreObserver { /* … */ } // @step:w-update

$page = new PagePoster('Para Cricket BD');
$match->subscribe($page); // {{oneLine}} // @step:w-subscribe
$match->recordBall(0, out: true); // {{wicketBall}} // @step:w-ball
// {{withZero}}
`

export const php: CodeSet = {
  main: { filename: 'LiveScore.php', source: main },
  without: { filename: 'LiveScoreWithoutObserver.php', source: without },
  with: { filename: 'PagePoster.php', source: withPattern },
}
