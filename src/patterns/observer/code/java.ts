import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.
// Java: every object already has a final notify() (from Object, for threads), so the Subject's method is
// called notifyObservers() here. It does the same job as notify() in the other languages.

const main = `
// {{score}}
record Score(int runs, int wickets, String overs, String last) {}

// {{observer}}
interface ScoreObserver {
    void update(Score score);
}

// {{subject}}
interface ScoreFeed {
    void subscribe(ScoreObserver o);
    void unsubscribe(ScoreObserver o);
    void notifyObservers();
}

// {{concreteSubject}}
class Match implements ScoreFeed {
    private final List<ScoreObserver> observers = new ArrayList<>(); // {{list}} // @step:list
    private int runs, wickets, balls;
    private String last = "";

    @Override public void subscribe(ScoreObserver o) { observers.add(o); } // @step:subscribe
    @Override public void unsubscribe(ScoreObserver o) { observers.remove(o); } // @step:unsubscribe

    public void recordBall(int runs, boolean out) {
        balls++; this.runs += runs; if (out) wickets++; // {{stateChanges}} // @step:score
        last = out ? "W" : String.valueOf(runs); // @step:score
        notifyObservers(); // {{thenTell}} // @step:notify
    }

    @Override public void notifyObservers() {
        var s = new Score(runs, wickets, toOvers(balls), last);
        for (ScoreObserver o : observers) o.update(s); // {{fanOut}} // @step:notify
    }
}

// {{concreteObservers}}
class ScoreApp implements ScoreObserver {
    @Override public void update(Score s) { showOnPhone("Mirpur " + s.runs() + "/" + s.wickets() + " (" + s.overs() + ")"); } // @step:update-app
}
class SmsAlert implements ScoreObserver {
    private final String phone;
    SmsAlert(String phone) { this.phone = phone; }
    @Override public void update(Score s) { sendSms(phone, s.last() + "! Mirpur " + s.runs() + "/" + s.wickets()); } // {{twoTaka}} // @step:update-sms
}
class TvTicker implements ScoreObserver {
    @Override public void update(Score s) { scrollTicker("MIRPUR " + s.runs() + "/" + s.wickets() + " · " + s.overs() + " OV"); } // @step:update-tv
}

// {{client}}
var match = new Match();
var app = new ScoreApp(); var sms = new SmsAlert("Rahim"); var tv = new TvTicker();
match.subscribe(app); match.subscribe(tv); // {{startSubs}}
match.recordBall(6, false); // {{scorerTaps}} // @step:ball,end
match.subscribe(sms); // {{rahimJoins}} // @step:subscribe
match.unsubscribe(sms); // {{rahimLeaves}} // @step:unsubscribe
`

const without = `
// {{withoutIntro}}
class Match {
    private final ScoreApp app = new ScoreApp(); // {{knowsEvery}} // @step:l1-fields
    private final SmsAlert sms = new SmsAlert("Rahim"); // @step:l1-fields
    private final TvTicker tv = new TvTicker(); // @step:l1-fields
    private int runs, wickets, balls;

    public void recordBall(int runs, boolean out) {
        balls++; this.runs += runs; if (out) wickets++; // @step:l1-score
        var s = new Score(this.runs, wickets, toOvers(balls));
        app.show(s); // {{hardCoded}} // @step:l1-app
        sms.send(s); // {{rahimPays}} // @step:l1-sms
        tv.scroll(s); // {{forgetOne}} // @step:l1-tv
    }
}

match.recordBall(4, false); // {{scorerTaps}} // @step:l1-call
// {{withoutNext}}
`

const withPattern = `
// {{withAdd}}
class PagePoster implements ScoreObserver { // {{newClass}} // @step:build-iface
    private final String page;
    PagePoster(String page) { this.page = page; }

    @Override public void update(Score s) { // @step:build-iface
        if (!s.last().equals("6") && !s.last().equals("W")) return; // {{ownFilter}} // @step:w-skip
        post(page, s.last() + "! Mirpur " + s.runs() + "/" + s.wickets()); // @step:w-post
    }
}

class Match implements ScoreFeed { /* … */ } // {{matchSame}} // @step:build-same,w-match
class ScoreApp implements ScoreObserver { /* … */ } // {{othersSame}} // @step:w-update
class TvTicker implements ScoreObserver { /* … */ } // @step:w-update

var page = new PagePoster("Para Cricket BD");
match.subscribe(page); // {{oneLine}} // @step:w-subscribe
match.recordBall(0, true); // {{wicketBall}} // @step:w-ball
// {{withZero}}
`

export const java: CodeSet = {
  main: { filename: 'LiveScore.java', source: main },
  without: { filename: 'LiveScoreWithoutObserver.java', source: without },
  with: { filename: 'PagePoster.java', source: withPattern },
}
