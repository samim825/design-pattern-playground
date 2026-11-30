import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.
// Ruby's standard library has an Observable module; the roles are written out here so each one is visible.

const main = `
# {{score}}
Score = Data.define(:runs, :wickets, :overs, :last)

# {{observer}}
module ScoreObserver
  def update(score) = raise NotImplementedError
end

# {{subject}}
module ScoreFeed
  def subscribe(o) = raise NotImplementedError
  def unsubscribe(o) = raise NotImplementedError
  def notify = raise NotImplementedError
end

# {{concreteSubject}}
class Match
  include ScoreFeed

  def initialize
    @observers = [] # {{list}} # @step:list
    @runs = @wickets = @balls = 0
    @last = ""
  end

  def subscribe(o) = @observers << o # @step:subscribe
  def unsubscribe(o) = @observers.delete(o) # @step:unsubscribe

  def record_ball(runs, out: false)
    @balls += 1; @runs += runs; @wickets += 1 if out # {{stateChanges}} # @step:score
    @last = out ? "W" : runs.to_s # @step:score
    notify # {{thenTell}} # @step:notify
  end

  def notify
    s = Score.new(runs: @runs, wickets: @wickets, overs: to_overs(@balls), last: @last)
    @observers.each { |o| o.update(s) } # {{fanOut}} # @step:notify
  end
end

# {{concreteObservers}}
class ScoreApp
  include ScoreObserver
  def update(s) = show_on_phone("Mirpur #{s.runs}/#{s.wickets} (#{s.overs})") # @step:update-app
end

class SmsAlert
  include ScoreObserver
  def initialize(phone) = @phone = phone
  def update(s) = send_sms(@phone, "#{s.last}! Mirpur #{s.runs}/#{s.wickets}") # {{twoTaka}} # @step:update-sms
end

class TvTicker
  include ScoreObserver
  def update(s) = scroll_ticker("MIRPUR #{s.runs}/#{s.wickets} · #{s.overs} OV") # @step:update-tv
end

# {{client}}
match = Match.new
app, sms, tv = ScoreApp.new, SmsAlert.new("Rahim"), TvTicker.new
match.subscribe(app); match.subscribe(tv) # {{startSubs}}
match.record_ball(6) # {{scorerTaps}} # @step:ball,end
match.subscribe(sms) # {{rahimJoins}} # @step:subscribe
match.unsubscribe(sms) # {{rahimLeaves}} # @step:unsubscribe
`

const without = `
# {{withoutIntro}}
class Match
  def initialize
    @app = ScoreApp.new # {{knowsEvery}} # @step:l1-fields
    @sms = SmsAlert.new("Rahim") # @step:l1-fields
    @tv = TvTicker.new # @step:l1-fields
    @runs = @wickets = @balls = 0
  end

  def record_ball(runs, out: false)
    @balls += 1; @runs += runs; @wickets += 1 if out # @step:l1-score
    s = [@runs, @wickets, to_overs(@balls)]
    @app.show(s) # {{hardCoded}} # @step:l1-app
    @sms.send_text(s) # {{rahimPays}} # @step:l1-sms
    @tv.scroll(s) # {{forgetOne}} # @step:l1-tv
  end
end

match.record_ball(4) # {{scorerTaps}} # @step:l1-call
# {{withoutNext}}
`

const withPattern = `
# {{withAdd}}
class PagePoster
  include ScoreObserver # {{newClass}} # @step:build-iface

  def initialize(page) = @page = page

  def update(s) # @step:build-iface
    return unless %w[6 W].include?(s.last) # {{ownFilter}} # @step:w-skip
    post(@page, "#{s.last}! Mirpur #{s.runs}/#{s.wickets}") # @step:w-post
  end
end

class Match; end # {{matchSame}} # @step:build-same,w-match
class ScoreApp; end # {{othersSame}} # @step:w-update
class TvTicker; end # @step:w-update

page = PagePoster.new("Para Cricket BD")
match.subscribe(page) # {{oneLine}} # @step:w-subscribe
match.record_ball(0, out: true) # {{wicketBall}} # @step:w-ball
# {{withZero}}
`

export const ruby: CodeSet = {
  main: { filename: 'live_score.rb', source: main },
  without: { filename: 'live_score_without_observer.rb', source: without },
  with: { filename: 'page_poster.rb', source: withPattern },
}
