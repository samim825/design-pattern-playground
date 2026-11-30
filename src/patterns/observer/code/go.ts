import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.
// Go: no classes; Match is a struct holding a slice of ScoreObserver interface values. Observers are
// pointers, so Unsubscribe can find one with ==. (Go has no "implements": any type with an Update method fits.)

const main = `
// {{score}}
type Score struct {
    Runs, Wickets int
    Overs, Last   string
}

// {{observer}}
type ScoreObserver interface {
    Update(s Score)
}

// {{subject}}
type ScoreFeed interface {
    Subscribe(o ScoreObserver)
    Unsubscribe(o ScoreObserver)
    Notify()
}

// {{concreteSubject}}
type Match struct {
    observers            []ScoreObserver // {{list}} // @step:list
    runs, wickets, balls int
    last                 string
}

func (m *Match) Subscribe(o ScoreObserver) { m.observers = append(m.observers, o) } // @step:subscribe
func (m *Match) Unsubscribe(o ScoreObserver) {
    m.observers = slices.DeleteFunc(m.observers, func(x ScoreObserver) bool { return x == o }) // @step:unsubscribe
}

func (m *Match) RecordBall(runs int, out bool) {
    m.balls++; m.runs += runs; if out { m.wickets++ } // {{stateChanges}} // @step:score
    m.last = strconv.Itoa(runs); if out { m.last = "W" } // @step:score
    m.Notify() // {{thenTell}} // @step:notify
}

func (m *Match) Notify() {
    s := Score{m.runs, m.wickets, toOvers(m.balls), m.last}
    for _, o := range m.observers { o.Update(s) } // {{fanOut}} // @step:notify
}

// {{concreteObservers}}
type ScoreApp struct{}
func (a *ScoreApp) Update(s Score) { showOnPhone(fmt.Sprintf("Mirpur %d/%d (%s)", s.Runs, s.Wickets, s.Overs)) } // @step:update-app

type SmsAlert struct{ Phone string }
func (a *SmsAlert) Update(s Score) { sendSMS(a.Phone, fmt.Sprintf("%s! Mirpur %d/%d", s.Last, s.Runs, s.Wickets)) } // {{twoTaka}} // @step:update-sms

type TvTicker struct{}
func (t *TvTicker) Update(s Score) { scrollTicker(fmt.Sprintf("MIRPUR %d/%d · %s OV", s.Runs, s.Wickets, s.Overs)) } // @step:update-tv

// {{client}}
match := &Match{}
app, sms, tv := &ScoreApp{}, &SmsAlert{Phone: "Rahim"}, &TvTicker{}
match.Subscribe(app); match.Subscribe(tv) // {{startSubs}}
match.RecordBall(6, false) // {{scorerTaps}} // @step:ball,end
match.Subscribe(sms) // {{rahimJoins}} // @step:subscribe
match.Unsubscribe(sms) // {{rahimLeaves}} // @step:unsubscribe
`

const without = `
// {{withoutIntro}}
type Match struct {
    app *ScoreApp // {{knowsEvery}} // @step:l1-fields
    sms *SmsAlert // @step:l1-fields
    tv  *TvTicker // @step:l1-fields
    runs, wickets, balls int
}

func (m *Match) RecordBall(runs int, out bool) {
    m.balls++; m.runs += runs; if out { m.wickets++ } // @step:l1-score
    s := Score{m.runs, m.wickets, toOvers(m.balls)}
    m.app.Show(s) // {{hardCoded}} // @step:l1-app
    m.sms.Send(s) // {{rahimPays}} // @step:l1-sms
    m.tv.Scroll(s) // {{forgetOne}} // @step:l1-tv
}

match.RecordBall(4, false) // {{scorerTaps}} // @step:l1-call
// {{withoutNext}}
`

const withPattern = `
// {{withAdd}}
type PagePoster struct{ Page string } // {{newClass}} // @step:build-iface

func (p *PagePoster) Update(s Score) { // @step:build-iface
    if s.Last != "6" && s.Last != "W" { return } // {{ownFilter}} // @step:w-skip
    post(p.Page, fmt.Sprintf("%s! Mirpur %d/%d", s.Last, s.Runs, s.Wickets)) // @step:w-post
}

type Match struct{ /* … */ } // {{matchSame}} // @step:build-same,w-match
type ScoreApp struct{ /* … */ } // {{othersSame}} // @step:w-update
type TvTicker struct{ /* … */ } // @step:w-update

page := &PagePoster{Page: "Para Cricket BD"}
match.Subscribe(page) // {{oneLine}} // @step:w-subscribe
match.RecordBall(0, true) // {{wicketBall}} // @step:w-ball
// {{withZero}}
`

export const go: CodeSet = {
  main: { filename: 'live_score.go', source: main },
  without: { filename: 'live_score_without_observer.go', source: without },
  with: { filename: 'page_poster.go', source: withPattern },
}
