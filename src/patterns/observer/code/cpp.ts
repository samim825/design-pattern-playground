import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.
// C++: the client owns its observers (std::unique_ptr); Match only keeps non-owning pointers to them,
// so unsubscribing never deletes anyone.

const main = `
// {{score}}
struct Score { int runs; int wickets; std::string overs; std::string last; };

// {{observer}}
class ScoreObserver {
public:
    virtual ~ScoreObserver() = default;
    virtual void update(const Score& score) = 0;
};

// {{subject}}
class ScoreFeed {
public:
    virtual ~ScoreFeed() = default;
    virtual void subscribe(ScoreObserver* o) = 0;
    virtual void unsubscribe(ScoreObserver* o) = 0;
    virtual void notify() = 0;
};

// {{concreteSubject}}
class Match : public ScoreFeed {
    std::vector<ScoreObserver*> observers; // {{list}} // @step:list
    int runs = 0, wickets = 0, balls = 0;
    std::string last;
public:
    void subscribe(ScoreObserver* o) override { observers.push_back(o); } // @step:subscribe
    void unsubscribe(ScoreObserver* o) override { std::erase(observers, o); } // @step:unsubscribe

    void recordBall(int r, bool out = false) {
        ++balls; runs += r; if (out) ++wickets; // {{stateChanges}} // @step:score
        last = out ? "W" : std::to_string(r); // @step:score
        notify(); // {{thenTell}} // @step:notify
    }

    void notify() override {
        Score s{runs, wickets, toOvers(balls), last};
        for (auto* o : observers) o->update(s); // {{fanOut}} // @step:notify
    }
};

// {{concreteObservers}}
class ScoreApp : public ScoreObserver {
public:
    void update(const Score& s) override { showOnPhone("Mirpur " + std::to_string(s.runs) + "/" + std::to_string(s.wickets)); } // @step:update-app
};
class SmsAlert : public ScoreObserver {
    std::string phone;
public:
    explicit SmsAlert(std::string p) : phone(std::move(p)) {}
    void update(const Score& s) override { sendSms(phone, s.last + "! Mirpur " + std::to_string(s.runs)); } // {{twoTaka}} // @step:update-sms
};
class TvTicker : public ScoreObserver {
public:
    void update(const Score& s) override { scrollTicker("MIRPUR " + std::to_string(s.runs) + " · " + s.overs + " OV"); } // @step:update-tv
};

// {{client}}
Match match;
auto app = std::make_unique<ScoreApp>(); auto tv = std::make_unique<TvTicker>();
auto sms = std::make_unique<SmsAlert>("Rahim");
match.subscribe(app.get()); match.subscribe(tv.get()); // {{startSubs}}
match.recordBall(6); // {{scorerTaps}} // @step:ball,end
match.subscribe(sms.get()); // {{rahimJoins}} // @step:subscribe
match.unsubscribe(sms.get()); // {{rahimLeaves}} // @step:unsubscribe
`

const without = `
// {{withoutIntro}}
class Match {
    ScoreApp app; // {{knowsEvery}} // @step:l1-fields
    SmsAlert sms{"Rahim"}; // @step:l1-fields
    TvTicker tv; // @step:l1-fields
    int runs = 0, wickets = 0, balls = 0;
public:
    void recordBall(int r, bool out = false) {
        ++balls; runs += r; if (out) ++wickets; // @step:l1-score
        Score s{runs, wickets, toOvers(balls)};
        app.show(s); // {{hardCoded}} // @step:l1-app
        sms.send(s); // {{rahimPays}} // @step:l1-sms
        tv.scroll(s); // {{forgetOne}} // @step:l1-tv
    }
};

match.recordBall(4); // {{scorerTaps}} // @step:l1-call
// {{withoutNext}}
`

const withPattern = `
// {{withAdd}}
class PagePoster : public ScoreObserver { // {{newClass}} // @step:build-iface
    std::string page;
public:
    explicit PagePoster(std::string p) : page(std::move(p)) {}
    void update(const Score& s) override { // @step:build-iface
        if (s.last != "6" && s.last != "W") return; // {{ownFilter}} // @step:w-skip
        post(page, s.last + "! Mirpur " + std::to_string(s.runs)); // @step:w-post
    }
};

class Match : public ScoreFeed { /* … */ }; // {{matchSame}} // @step:build-same,w-match
class ScoreApp : public ScoreObserver { /* … */ }; // {{othersSame}} // @step:w-update
class TvTicker : public ScoreObserver { /* … */ }; // @step:w-update

auto page = std::make_unique<PagePoster>("Para Cricket BD");
match.subscribe(page.get()); // {{oneLine}} // @step:w-subscribe
match.recordBall(0, true); // {{wicketBall}} // @step:w-ball
// {{withZero}}
`

export const cpp: CodeSet = {
  main: { filename: 'live_score.cpp', source: main },
  without: { filename: 'live_score_without_observer.cpp', source: without },
  with: { filename: 'page_poster.cpp', source: withPattern },
}
