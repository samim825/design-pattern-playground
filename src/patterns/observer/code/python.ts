import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.

const main = `
# {{score}}
@dataclass(frozen=True)
class Score:
    runs: int
    wickets: int
    overs: str
    last: str

# {{observer}}
class ScoreObserver(Protocol):
    def update(self, score: Score) -> None: ...

# {{subject}}
class ScoreFeed(ABC):
    @abstractmethod
    def subscribe(self, o: ScoreObserver) -> None: ...
    @abstractmethod
    def unsubscribe(self, o: ScoreObserver) -> None: ...
    @abstractmethod
    def notify(self) -> None: ...

# {{concreteSubject}}
class Match(ScoreFeed):
    def __init__(self) -> None:
        self._observers: list[ScoreObserver] = []  # {{list}} # @step:list
        self._runs = self._wickets = self._balls = 0
        self._last = ""

    def subscribe(self, o: ScoreObserver) -> None: self._observers.append(o)  # @step:subscribe
    def unsubscribe(self, o: ScoreObserver) -> None: self._observers.remove(o)  # @step:unsubscribe

    def record_ball(self, runs: int, out: bool = False) -> None:
        self._balls += 1; self._runs += runs; self._wickets += out  # {{stateChanges}} # @step:score
        self._last = "W" if out else str(runs)  # @step:score
        self.notify()  # {{thenTell}} # @step:notify

    def notify(self) -> None:
        s = Score(self._runs, self._wickets, to_overs(self._balls), self._last)
        for o in self._observers: o.update(s)  # {{fanOut}} # @step:notify

# {{concreteObservers}}
class ScoreApp:
    def update(self, s: Score) -> None: show_on_phone(f"Mirpur {s.runs}/{s.wickets} ({s.overs})")  # @step:update-app

class SmsAlert:
    def __init__(self, phone: str) -> None: self.phone = phone
    def update(self, s: Score) -> None: send_sms(self.phone, f"{s.last}! Mirpur {s.runs}/{s.wickets}")  # {{twoTaka}} # @step:update-sms

class TvTicker:
    def update(self, s: Score) -> None: scroll_ticker(f"MIRPUR {s.runs}/{s.wickets} · {s.overs} OV")  # @step:update-tv

# {{client}}
match = Match()
app, sms, tv = ScoreApp(), SmsAlert("Rahim"), TvTicker()
match.subscribe(app); match.subscribe(tv)  # {{startSubs}}
match.record_ball(6)  # {{scorerTaps}} # @step:ball,end
match.subscribe(sms)  # {{rahimJoins}} # @step:subscribe
match.unsubscribe(sms)  # {{rahimLeaves}} # @step:unsubscribe
`

const without = `
# {{withoutIntro}}
class Match:
    def __init__(self) -> None:
        self.app = ScoreApp()  # {{knowsEvery}} # @step:l1-fields
        self.sms = SmsAlert("Rahim")  # @step:l1-fields
        self.tv = TvTicker()  # @step:l1-fields
        self.runs = self.wickets = self.balls = 0

    def record_ball(self, runs: int, out: bool = False) -> None:
        self.balls += 1; self.runs += runs; self.wickets += out  # @step:l1-score
        s = (self.runs, self.wickets, to_overs(self.balls))
        self.app.show(s)  # {{hardCoded}} # @step:l1-app
        self.sms.send(s)  # {{rahimPays}} # @step:l1-sms
        self.tv.scroll(s)  # {{forgetOne}} # @step:l1-tv

match.record_ball(4)  # {{scorerTaps}} # @step:l1-call
# {{withoutNext}}
`

const withPattern = `
# {{withAdd}}
class PagePoster:  # {{newClass}} # @step:build-iface
    def __init__(self, page: str) -> None:
        self.page = page

    def update(self, s: Score) -> None:  # @step:build-iface
        if s.last not in ("6", "W"): return  # {{ownFilter}} # @step:w-skip
        post(self.page, f"{s.last}! Mirpur {s.runs}/{s.wickets}")  # @step:w-post

class Match(ScoreFeed): ...  # {{matchSame}} # @step:build-same,w-match
class ScoreApp: ...  # {{othersSame}} # @step:w-update
class TvTicker: ...  # @step:w-update

page = PagePoster("Para Cricket BD")
match.subscribe(page)  # {{oneLine}} # @step:w-subscribe
match.record_ball(0, out=True)  # {{wicketBall}} # @step:w-ball
# {{withZero}}
`

export const python: CodeSet = {
  main: { filename: 'live_score.py', source: main },
  without: { filename: 'live_score_without_observer.py', source: without },
  with: { filename: 'page_poster.py', source: withPattern },
}
