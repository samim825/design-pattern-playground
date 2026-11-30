import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.
// Swift: observers are classes (ScoreObserver: AnyObject), so unsubscribe can find one by identity with ===.
// (Combine or NotificationCenter would do this in an app; the classic protocols show the roles.)

const main = `
// {{score}}
struct Score { let runs: Int; let wickets: Int; let overs: String; let last: String }

// {{observer}}
protocol ScoreObserver: AnyObject {
    func update(_ score: Score)
}

// {{subject}}
protocol ScoreFeed {
    func subscribe(_ o: any ScoreObserver)
    func unsubscribe(_ o: any ScoreObserver)
    func notify()
}

// {{concreteSubject}}
final class Match: ScoreFeed {
    private var observers: [any ScoreObserver] = [] // {{list}} // @step:list
    private var runs = 0, wickets = 0, balls = 0
    private var last = ""

    func subscribe(_ o: any ScoreObserver) { observers.append(o) } // @step:subscribe
    func unsubscribe(_ o: any ScoreObserver) { observers.removeAll { $0 === o } } // @step:unsubscribe

    func recordBall(_ r: Int, out: Bool = false) {
        balls += 1; runs += r; if out { wickets += 1 } // {{stateChanges}} // @step:score
        last = out ? "W" : String(r) // @step:score
        notify() // {{thenTell}} // @step:notify
    }

    func notify() {
        let s = Score(runs: runs, wickets: wickets, overs: toOvers(balls), last: last)
        observers.forEach { $0.update(s) } // {{fanOut}} // @step:notify
    }
}

// {{concreteObservers}}
final class ScoreApp: ScoreObserver {
    func update(_ s: Score) { showOnPhone("Mirpur " + String(s.runs) + "/" + String(s.wickets) + " (" + s.overs + ")") } // @step:update-app
}
final class SmsAlert: ScoreObserver {
    let phone: String
    init(phone: String) { self.phone = phone }
    func update(_ s: Score) { sendSMS(phone, s.last + "! Mirpur " + String(s.runs) + "/" + String(s.wickets)) } // {{twoTaka}} // @step:update-sms
}
final class TvTicker: ScoreObserver {
    func update(_ s: Score) { scrollTicker("MIRPUR " + String(s.runs) + "/" + String(s.wickets) + " · " + s.overs + " OV") } // @step:update-tv
}

// {{client}}
let match = Match()
let app = ScoreApp(), sms = SmsAlert(phone: "Rahim"), tv = TvTicker()
match.subscribe(app); match.subscribe(tv) // {{startSubs}}
match.recordBall(6) // {{scorerTaps}} // @step:ball,end
match.subscribe(sms) // {{rahimJoins}} // @step:subscribe
match.unsubscribe(sms) // {{rahimLeaves}} // @step:unsubscribe
`

const without = `
// {{withoutIntro}}
final class Match {
    private let app = ScoreApp() // {{knowsEvery}} // @step:l1-fields
    private let sms = SmsAlert(phone: "Rahim") // @step:l1-fields
    private let tv = TvTicker() // @step:l1-fields
    private var runs = 0, wickets = 0, balls = 0

    func recordBall(_ r: Int, out: Bool = false) {
        balls += 1; runs += r; if out { wickets += 1 } // @step:l1-score
        let s = (runs, wickets, toOvers(balls))
        app.show(s) // {{hardCoded}} // @step:l1-app
        sms.send(s) // {{rahimPays}} // @step:l1-sms
        tv.scroll(s) // {{forgetOne}} // @step:l1-tv
    }
}

match.recordBall(4) // {{scorerTaps}} // @step:l1-call
// {{withoutNext}}
`

const withPattern = `
// {{withAdd}}
final class PagePoster: ScoreObserver { // {{newClass}} // @step:build-iface
    let page: String
    init(page: String) { self.page = page }

    func update(_ s: Score) { // @step:build-iface
        guard s.last == "6" || s.last == "W" else { return } // {{ownFilter}} // @step:w-skip
        post(page, s.last + "! Mirpur " + String(s.runs) + "/" + String(s.wickets)) // @step:w-post
    }
}

final class Match: ScoreFeed { /* … */ } // {{matchSame}} // @step:build-same,w-match
final class ScoreApp: ScoreObserver { /* … */ } // {{othersSame}} // @step:w-update
final class TvTicker: ScoreObserver { /* … */ } // @step:w-update

let page = PagePoster(page: "Para Cricket BD")
match.subscribe(page) // {{oneLine}} // @step:w-subscribe
match.recordBall(0, out: true) // {{wicketBall}} // @step:w-ball
// {{withZero}}
`

export const swift: CodeSet = {
  main: { filename: 'LiveScore.swift', source: main },
  without: { filename: 'LiveScoreWithoutObserver.swift', source: without },
  with: { filename: 'PagePoster.swift', source: withPattern },
}
