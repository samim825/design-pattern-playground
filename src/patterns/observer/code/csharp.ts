import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.
// C#: events and delegates (or IObservable<T>) are the built-in way to do this; the classic interfaces are
// shown here so every Observer role stays visible.

const main = `
// {{score}}
public record Score(int Runs, int Wickets, string Overs, string Last);

// {{observer}}
public interface IScoreObserver
{
    void Update(Score score);
}

// {{subject}}
public interface IScoreFeed
{
    void Subscribe(IScoreObserver o);
    void Unsubscribe(IScoreObserver o);
    void Notify();
}

// {{concreteSubject}}
public sealed class Match : IScoreFeed
{
    private readonly List<IScoreObserver> _observers = new(); // {{list}} // @step:list
    private int _runs, _wickets, _balls;
    private string _last = "";

    public void Subscribe(IScoreObserver o) => _observers.Add(o); // @step:subscribe
    public void Unsubscribe(IScoreObserver o) => _observers.Remove(o); // @step:unsubscribe

    public void RecordBall(int runs, bool isOut = false)
    {
        _balls++; _runs += runs; if (isOut) _wickets++; // {{stateChanges}} // @step:score
        _last = isOut ? "W" : runs.ToString(); // @step:score
        Notify(); // {{thenTell}} // @step:notify
    }

    public void Notify()
    {
        var s = new Score(_runs, _wickets, ToOvers(_balls), _last);
        foreach (var o in _observers) o.Update(s); // {{fanOut}} // @step:notify
    }
}

// {{concreteObservers}}
public sealed class ScoreApp : IScoreObserver
{
    public void Update(Score s) => ShowOnPhone("Mirpur " + s.Runs + "/" + s.Wickets + " (" + s.Overs + ")"); // @step:update-app
}
public sealed class SmsAlert(string phone) : IScoreObserver
{
    public void Update(Score s) => SendSms(phone, s.Last + "! Mirpur " + s.Runs + "/" + s.Wickets); // {{twoTaka}} // @step:update-sms
}
public sealed class TvTicker : IScoreObserver
{
    public void Update(Score s) => ScrollTicker("MIRPUR " + s.Runs + "/" + s.Wickets + " · " + s.Overs + " OV"); // @step:update-tv
}

// {{client}}
var match = new Match();
var app = new ScoreApp(); var sms = new SmsAlert("Rahim"); var tv = new TvTicker();
match.Subscribe(app); match.Subscribe(tv); // {{startSubs}}
match.RecordBall(6); // {{scorerTaps}} // @step:ball,end
match.Subscribe(sms); // {{rahimJoins}} // @step:subscribe
match.Unsubscribe(sms); // {{rahimLeaves}} // @step:unsubscribe
`

const without = `
// {{withoutIntro}}
public sealed class Match
{
    private readonly ScoreApp _app = new(); // {{knowsEvery}} // @step:l1-fields
    private readonly SmsAlert _sms = new("Rahim"); // @step:l1-fields
    private readonly TvTicker _tv = new(); // @step:l1-fields
    private int _runs, _wickets, _balls;

    public void RecordBall(int runs, bool isOut = false)
    {
        _balls++; _runs += runs; if (isOut) _wickets++; // @step:l1-score
        var s = new Score(_runs, _wickets, ToOvers(_balls));
        _app.Show(s); // {{hardCoded}} // @step:l1-app
        _sms.Send(s); // {{rahimPays}} // @step:l1-sms
        _tv.Scroll(s); // {{forgetOne}} // @step:l1-tv
    }
}

match.RecordBall(4); // {{scorerTaps}} // @step:l1-call
// {{withoutNext}}
`

const withPattern = `
// {{withAdd}}
public sealed class PagePoster(string page) : IScoreObserver // {{newClass}} // @step:build-iface
{
    public void Update(Score s) // @step:build-iface
    {
        if (s.Last != "6" && s.Last != "W") return; // {{ownFilter}} // @step:w-skip
        Post(page, s.Last + "! Mirpur " + s.Runs + "/" + s.Wickets); // @step:w-post
    }
}

public sealed class Match : IScoreFeed { /* … */ } // {{matchSame}} // @step:build-same,w-match
public sealed class ScoreApp : IScoreObserver { /* … */ } // {{othersSame}} // @step:w-update
public sealed class TvTicker : IScoreObserver { /* … */ } // @step:w-update

var page = new PagePoster("Para Cricket BD");
match.Subscribe(page); // {{oneLine}} // @step:w-subscribe
match.RecordBall(0, isOut: true); // {{wicketBall}} // @step:w-ball
// {{withZero}}
`

export const csharp: CodeSet = {
  main: { filename: 'LiveScore.cs', source: main },
  without: { filename: 'LiveScoreWithoutObserver.cs', source: without },
  with: { filename: 'PagePoster.cs', source: withPattern },
}
