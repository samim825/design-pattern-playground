import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.
// Rust: the client keeps its own handle to each observer, so Match holds shared Rc<dyn ScoreObserver>
// pointers, and unsubscribe finds one with Rc::ptr_eq (the same object, not an equal one).
// `match` is a keyword in Rust, so the Match value is called `game`.

const main = `
// {{score}}
pub struct Score { pub runs: u32, pub wickets: u32, pub overs: String, pub last: String }

// {{observer}}
pub trait ScoreObserver {
    fn update(&self, score: &Score);
}

// {{subject}}
pub trait ScoreFeed {
    fn subscribe(&mut self, o: Rc<dyn ScoreObserver>);
    fn unsubscribe(&mut self, o: &Rc<dyn ScoreObserver>);
    fn notify(&self);
}

// {{concreteSubject}}
#[derive(Default)]
pub struct Match { observers: Vec<Rc<dyn ScoreObserver>>, runs: u32, wickets: u32, balls: u32, last: String } // {{list}} // @step:list

impl Match {
    pub fn record_ball(&mut self, runs: u32, out: bool) {
        self.balls += 1; self.runs += runs; if out { self.wickets += 1; } // {{stateChanges}} // @step:score
        self.last = if out { "W".into() } else { runs.to_string() }; // @step:score
        self.notify(); // {{thenTell}} // @step:notify
    }
}

impl ScoreFeed for Match {
    fn subscribe(&mut self, o: Rc<dyn ScoreObserver>) { self.observers.push(o); } // @step:subscribe
    fn unsubscribe(&mut self, o: &Rc<dyn ScoreObserver>) { self.observers.retain(|x| !Rc::ptr_eq(x, o)); } // @step:unsubscribe
    fn notify(&self) {
        let s = Score { runs: self.runs, wickets: self.wickets, overs: to_overs(self.balls), last: self.last.clone() };
        for o in &self.observers { o.update(&s); } // {{fanOut}} // @step:notify
    }
}

// {{concreteObservers}}
pub struct ScoreApp;
impl ScoreObserver for ScoreApp { fn update(&self, s: &Score) { show_on_phone(format!("Mirpur {}/{} ({})", s.runs, s.wickets, s.overs)); } } // @step:update-app
pub struct SmsAlert { pub phone: String }
impl ScoreObserver for SmsAlert { fn update(&self, s: &Score) { send_sms(&self.phone, format!("{}! Mirpur {}/{}", s.last, s.runs, s.wickets)); } } // {{twoTaka}} // @step:update-sms
pub struct TvTicker;
impl ScoreObserver for TvTicker { fn update(&self, s: &Score) { scroll_ticker(format!("MIRPUR {}/{} · {} OV", s.runs, s.wickets, s.overs)); } } // @step:update-tv

// {{client}}
let mut game = Match::default();
let (app, tv): (Rc<dyn ScoreObserver>, Rc<dyn ScoreObserver>) = (Rc::new(ScoreApp), Rc::new(TvTicker));
let sms: Rc<dyn ScoreObserver> = Rc::new(SmsAlert { phone: "Rahim".into() });
game.subscribe(app.clone()); game.subscribe(tv.clone()); // {{startSubs}}
game.record_ball(6, false); // {{scorerTaps}} // @step:ball,end
game.subscribe(sms.clone()); // {{rahimJoins}} // @step:subscribe
game.unsubscribe(&sms); // {{rahimLeaves}} // @step:unsubscribe
`

const without = `
// {{withoutIntro}}
pub struct Match {
    app: ScoreApp, // {{knowsEvery}} // @step:l1-fields
    sms: SmsAlert, // @step:l1-fields
    tv: TvTicker, // @step:l1-fields
    runs: u32, wickets: u32, balls: u32,
}

impl Match {
    pub fn record_ball(&mut self, runs: u32, out: bool) {
        self.balls += 1; self.runs += runs; if out { self.wickets += 1; } // @step:l1-score
        let s = (self.runs, self.wickets, to_overs(self.balls));
        self.app.show(&s); // {{hardCoded}} // @step:l1-app
        self.sms.send(&s); // {{rahimPays}} // @step:l1-sms
        self.tv.scroll(&s); // {{forgetOne}} // @step:l1-tv
    }
}

game.record_ball(4, false); // {{scorerTaps}} // @step:l1-call
// {{withoutNext}}
`

const withPattern = `
// {{withAdd}}
pub struct PagePoster { pub page: String }

impl ScoreObserver for PagePoster { // {{newClass}} // @step:build-iface
    fn update(&self, s: &Score) { // @step:build-iface
        if s.last != "6" && s.last != "W" { return; } // {{ownFilter}} // @step:w-skip
        post(&self.page, format!("{}! Mirpur {}/{}", s.last, s.runs, s.wickets)); // @step:w-post
    }
}

impl ScoreFeed for Match { /* … */ } // {{matchSame}} // @step:build-same,w-match
impl ScoreObserver for ScoreApp { /* … */ } // {{othersSame}} // @step:w-update
impl ScoreObserver for TvTicker { /* … */ } // @step:w-update

let page: Rc<dyn ScoreObserver> = Rc::new(PagePoster { page: "Para Cricket BD".into() });
game.subscribe(page.clone()); // {{oneLine}} // @step:w-subscribe
game.record_ball(0, true); // {{wicketBall}} // @step:w-ball
// {{withZero}}
`

export const rust: CodeSet = {
  main: { filename: 'live_score.rs', source: main },
  without: { filename: 'live_score_without_observer.rs', source: without },
  with: { filename: 'page_poster.rs', source: withPattern },
}
