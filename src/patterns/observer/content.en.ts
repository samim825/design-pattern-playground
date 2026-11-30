import type { PatternContent } from '@/types/pattern'

export const en = {
  title: 'Observer',
  tagline: 'One ball, every screen: the match tells everyone who subscribed, and never needs to know who they are.',
  intent:
    'Define a one-to-many link between objects: when one object (the subject) changes, every object that subscribed to it (the observers) is told automatically. The subject only knows a list of observers with an update() method, so observers can join or leave at runtime without the subject changing.',

  scenario: {
    title: 'Live score of the Para League final in Mirpur',
    paragraphs: [
      'It is the final of the Dhaka Para Premier League: Mirpur Tigers are chasing 156 against Uttara Sharks. Nusrat is the official scorer at the ground. Every ball she taps on her tablet goes into one Match object: runs, wickets and overs.',
      'Three screens want that score the moment it changes. Mitu follows on the Chhokka score app on her phone. Rahim gets an SMS alert for every ball, at ৳2 a message. And Karim’s tea stall in Mirpur 2 shows a TV ticker, because customers order another cup of cha when the match is tight. Later, the Para Cricket BD page wants to post wickets and sixes too.',
      'If Match calls every screen itself, it must know each one by name, every new screen means editing Match in the middle of the final, and a screen that is forgotten shows an old score. Observer lets Match keep a simple list of subscribers and call update(score) on each of them, whoever they are.',
    ],
    problem:
      'When one object’s change must reach many others, hard-coding the calls ties the subject to every display: stopping one (Rahim’s SMS) or adding one (a new page, a new LED screen) means editing and redeploying the subject, and any display that is missed silently shows stale data.',
  },

  visual: {
    // Game HUD
    levelsLabel: 'Game levels',
    levelLabel: 'Level {{n}}',
    level1Title: 'Call every screen yourself',
    level2Title: 'Subscribe and notify',
    level3Title: 'A new subscriber: the page',
    level1Goal:
      'No pattern yet: Match’s recordBall() calls ScoreApp, SmsAlert and TvTicker by name. Decide what Match calls or how to change it, then watch each ball reach the screens.',
    level2Goal:
      'Now Match keeps a list of ScoreObservers and notify() calls update(score) on each one. Choose who notifies, when to subscribe and how to unsubscribe, and watch the fan-out.',
    level3Goal:
      'The Para Cricket BD page wants to post wickets and sixes. Add it as a new observer without touching Match, then play the last overs of the final.',
    locked: 'Locked',
    earned: 'Cha sold at Karim’s stall',
    restart: 'Restart game',
    turnOf: 'Moment {{n}}/{{total}}',

    // The story
    teamShort: 'Mirpur',
    teamLong: 'Mirpur Tigers',
    versus: 'vs Uttara Sharks',
    target: 'Target {{n}}',
    oversShort: 'ov',
    clientWho: 'Nusrat, the scorer at the ground',
    appWho: 'Mitu’s phone · Chhokka app',
    smsWho: 'Rahim’s phone · ৳2 per SMS',
    tvWho: 'Karim’s tea stall, Mirpur 2',
    pageWho: 'Para Cricket BD page',
    ledTitle: 'LedTicker',
    ledNote: 'Karim’s new LED screen: it only has flash()',
    smsBill: 'Rahim paid {{amount}}',
    smsUnwanted: 'unwanted!',
    smsNone: 'no SMS',
    pageNone: 'no post yet',
    pageSkip: 'skipped: not a wicket or a six',
    postWicket: '☝️ WICKET! {{score}}',
    postSix: '🏏 SIX! {{score}}',
    postWin: '🏆 SIX! Mirpur Tigers win the final!',
    stale: 'old score!',
    notSubscribed: 'not subscribed',
    removedCall: 'call removed from Match',
    ledBlank: 'blank: tv.scroll() is not there',
    nulledTag: 'sms = null, but Match still holds it',
    notBuilt: 'not built yet',
    newTag: 'new',
    edited: 'Match edited {{n}}×',
    hardCalls: 'Hard-coded calls in recordBall()',
    observersLabel: 'observers list',
    emptyList: 'empty',
    subjectIfaceNote: 'subscribe · unsubscribe · notify',
    observerIfaceNote: 'update(score): all Match knows about a screen',
    ball1: 'a single',
    ball2: 'two runs',
    ball4: 'a FOUR',
    ball6: 'a SIX',
    ballW: 'a WICKET',

    // Roles and nodes
    clientRole: 'Client',
    subjectRole: 'ConcreteSubject',
    noPatternRole: 'No pattern',
    displayRole: 'Display',
    observerRole: 'ConcreteObserver',
    subjectIfaceRole: 'Subject',
    observerIfaceRole: 'Observer',

    // Reactions
    reactTv1: '😠 “It’s {{score}}!”',
    reactTv2: '😤 “The TV says {{old}}!”',
    reactLed: '😕 “Karim bhai, your new TV is dead!”',
    reactCharged: '😤 Rahim: “{{amount}} gone! I said stop!”',
    reactEarly: '😤 Rahim: “Only the last 5 overs, I said!”',
    reactMissed: '😢 Rahim: “A FOUR, and no SMS?”',
    reactOk: '☕ “Another cup, Karim bhai!”',

    // Situations
    situationLabel: 'Situation',
    'sit1-1': 'Over 14, Mirpur 83/2. Nusrat is about to record the next ball. Karim’s stall is full of customers watching the TV.',
    'sit1-2': 'Rahim texts the organisers: “My balance is low, stop my SMS alerts!” The next ball is coming.',
    'sit1-3': 'Karim just swapped his old TV for a new LED screen. Its class is LedTicker, and it has flash() instead of scroll().',
    'sit2-1': 'Mirpur 88/3 in over 15. Mitu’s app and Karim’s TV are subscribed. A big hit is coming.',
    'sit2-2':
      'Rahim wants SMS alerts again, but only from over 16, the last 5 overs. One ball is left in over 15, then over 16 begins.',
    'sit2-3': 'Rahim is subscribed, but his balance is low again: “Stop the SMS!” The next ball is coming.',
    'sit3-1': 'Over 18, Mirpur 128/5. The Para Cricket BD page has just subscribed. A ball is coming.',
    'sit3-2': 'Mirpur 140/6. Only a quick single is coming. Will the page post it?',
    'sit3-3': 'Last ball! Mirpur 150/6, they need 6 to win. Every screen is waiting.',

    // Questions and choices
    yourChoice: 'Your choice',
    'ask1-1': 'Which screens must recordBall() call?',
    'ask1-2': 'How do you stop Rahim’s SMS?',
    'ask1-3': 'What about Karim’s new LedTicker?',
    'ask2-1': 'Who tells the screens about the six?',
    'ask2-2': 'When does the app call match.subscribe(sms)?',
    'ask2-3': 'How do you stop Rahim’s SMS now?',
    optCallAll: 'All three: app.show(), sms.send(), tv.scroll()',
    optSkipTv: 'Only the phones: app.show() and sms.send()',
    optEditMatch: 'Open Match, delete the sms.send() line, redeploy',
    optLeaveIt: 'Leave Match alone: Rahim can ignore the messages',
    optEditAgain: 'Edit Match again: new LedTicker field, call led.flash()',
    optKeepOld: 'Keep calling tv.scroll(): the LED will work it out',
    optNotify: 'Match.notify(): loop over the observers, call update()',
    optScorer: 'Nusrat calls each screen’s update() herself',
    optAtOver16: 'After the last ball of over 15, as over 16 begins',
    optNow: 'Right now, before the last ball of over 15',
    optNever: 'Never: SmsAlert will find out by itself',
    optUnsub: 'match.unsubscribe(sms)',
    optNull: 'sms = null: throw away Rahim’s SmsAlert object',

    // Result
    resultOk: '{{cups}} cups of cha sold: +{{coins}}',
    resultTv: 'Karim’s TV showed an old score: the stall argued instead of ordering cha!',
    resultLed: 'Karim’s new screen stayed blank: customers left!',
    resultCharged: 'Rahim paid for SMS he didn’t want!',
    resultMissed: 'Rahim missed the four!',

    // Builder (level 3)
    builderTitle: 'Add the Para Cricket BD page',
    builderStep1: 'Step 1 · What does PagePoster implement?',
    builderStep2: 'Step 2 · What changes in Match?',
    q1: 'The page should hear about every ball, like the other screens. What must the new PagePoster class implement?',
    q1Observer: 'ScoreObserver: one method, update(score)',
    q1Extend: 'Extend Match and override recordBall()',
    q1Own: 'Its own post(text) method, and Match calls it',
    q2: 'PagePoster is written. What do you change in Match so the page gets the score?',
    q2Nothing: 'Nothing: just call match.subscribe(page)',
    q2AddCall: 'Add page.update(s) inside notify()',
    q2AddList: 'Add a pages list next to observers',
    editsLine: 'PagePoster: 1 new class',
    zeroEdits: 'Match: 0 lines · other screens: 0 lines',
    flyIn: 'Subscribe the page',

    // Turn
    playButton: 'Play',
    nextTurn: 'Next ball',
    finishLevel: 'Finish level',
    tryAgain: 'Try again',

    // Level end
    levelDone: 'Level {{n}} complete!',
    nextLevel: 'Next level',
    replayLevel: 'Play this level again',
    playAgain: 'Play again from level 1',
    l1Teaser:
      'Every screen got the score, but Match had to call each one by name. Stopping Rahim’s SMS meant editing Match, and a new screen meant editing it again, in the middle of a final. Next, the Para Cricket BD page wants the score. Another edit?',
    l2Summary:
      'Match never named a screen. It kept a list of ScoreObservers, and notify() called update(score) on whoever was subscribed. Rahim joined and left at runtime with subscribe() and unsubscribe(), and Match didn’t change a line.',
    recapTitle: 'What you learned',
    recap1:
      'Without Observer, the subject calls every display by name: forget one and it shows an old score, and every display that joins or leaves means editing the subject.',
    recap2:
      'Observer: the Subject (Match) keeps a list of observers and notify() calls update(score) on each. Observers subscribe and unsubscribe at runtime; the subject only knows the ScoreObserver interface.',
    recap3:
      'A new observer (PagePoster) is one new class with update(score), plus one subscribe() call. Match: 0 lines edited, and the page even filters for itself, posting only wickets and sixes.',

    whatsHappening: "What's happening",
    note: 'The league, teams, players, the Chhokka app, the page, the scores and the prices are made up for this example.',
  },

  steps: {
    // Level 1: no pattern
    tutorial:
      'No pattern yet: Match’s recordBall() must call every screen by name. The right answer is already picked: call all three. Press Play and watch the four reach each screen.',
    'idle1-1': 'Nusrat is about to record a ball. Which screens must recordBall() call?',
    'idle1-2': 'Rahim wants his SMS alerts stopped before the next ball. How?',
    'idle1-3': 'Karim’s new LED screen has flash(), not scroll(). What do you do about Match?',
    picked1: 'You picked: {{choice}}. Press Play and watch the ball reach the screens.',
    'l1-ball': 'Nusrat taps {{ball}} on her tablet: match.recordBall() runs.',
    'l1-score': 'Match adds the ball to its score: {{score}}. Now Match itself must tell every screen.',
    'l1-app': 'recordBall() calls app.show(s) by name: Mitu’s phone shows {{score}}.',
    'l1-sms': 'recordBall() calls sms.send(s): Rahim gets an SMS and pays ৳2.',
    'l1-sms-unwanted':
      'The sms.send(s) line is still inside Match, so Rahim gets another SMS and pays ৳2, even though he asked to stop.',
    'l1-tv': 'recordBall() calls tv.scroll(s): Karim’s TV ticker shows {{score}}.',
    'l1-led': 'Match now calls led.flash(s): Karim’s new LED screen shows {{score}}.',
    'l1-skip-tv':
      'recordBall() never calls tv.scroll(). Nobody else will either: Karim’s TV still shows {{old}}.',
    'l1-led-broken':
      'Match still has a TvTicker field and calls tv.scroll(), but Karim’s screen is a LedTicker now. The new screen gets nothing and stays blank.',
    'l1-edit-sms':
      'You open Match in the middle of the final, delete the sms.send() line and redeploy. It works, but Match had to change for one person’s SMS.',
    'l1-edit-led':
      'You open Match again: swap the TvTicker field for a LedTicker, and tv.scroll() for led.flash(). Match depends on every screen’s class and method names.',
    'react-tv': 'The customers argue: the TV says {{old}}, a phone says {{score}}. Nobody orders cha while they argue.',
    'react-led': 'The new LED screen stays blank. The customers leave for another stall.',
    'react-charged': 'Rahim checks his balance: {{bill}} gone on SMS he asked to stop.',
    'react-early': 'Rahim checks his phone: an SMS from over 15, ৳2 he never meant to spend.',
    'react-missed': 'Mirpur hit a four, and Rahim got nothing: SmsAlert was never on the list.',
    'l1-ok-1':
      '{{cups}} cups of cha: +{{coins}}! Every screen showed {{score}}, because recordBall() called all three by name.',
    'l1-ok-2':
      '{{cups}} cups of cha: +{{coins}}! Rahim’s SMS stopped, but only because you edited and redeployed Match during the final.',
    'l1-ok-3':
      '{{cups}} cups of cha: +{{coins}}! The LED screen works. That is the second edit to Match in one match, just to change who gets the score.',
    'l1-fail-skipTv':
      '😵 Match only tells the screens it calls by name. Skip tv.scroll() and Karim’s TV is stuck on an old score. With hard-coded calls, every display must be remembered, every ball.',
    'l1-fail-leaveIt':
      '😵 The sms.send() call lives inside Match, so the only way to stop it is to edit Match. Ignoring it doesn’t help: Rahim still pays ৳2 a ball.',
    'l1-fail-keepOld':
      '😵 Match calls tv.scroll() on a TvTicker field. Karim’s screen is a LedTicker with flash(), so nothing reaches it. Match has to change whenever a display’s class changes.',
    'level1-done':
      'Level complete! The score reached every screen, but Match had to know each one by name, and change whenever a screen joined, left or was swapped.',

    // Level 2: Observer
    'idle2-1': 'A big hit is coming. Who tells the subscribed screens?',
    'idle2-2': 'Rahim wants SMS only from over 16. When should the app subscribe his SmsAlert?',
    'idle2-3': 'Rahim wants the SMS stopped. How?',
    picked2: 'You picked: {{choice}}. Press Play and watch the fan-out.',
    ball: 'Nusrat taps {{ball}}: the app calls match.recordBall().',
    score: 'Match updates its own state: {{score}}. The score lives in one place only.',
    notify:
      'Match calls notify(): it loops over its observers list and calls update(score) on each one. It doesn’t know which screens they are.',
    'update-app': 'ScoreApp.update(score): Mitu’s phone shows {{score}}.',
    'update-sms': 'SmsAlert.update(score): Rahim gets “{{sms}}” and pays ৳2.',
    'update-sms-unwanted': 'SmsAlert.update(score): Rahim gets “{{sms}}” and pays ৳2, but he didn’t want this one.',
    'update-tv': 'TvTicker.update(score): Karim’s ticker scrolls {{score}}.',
    'no-notify': 'Match updates its score to {{score}}, but never calls notify(). Telling the screens is now Nusrat’s job.',
    'scorer-app': 'Nusrat stops scoring to call app.update() herself. Mitu’s phone shows {{score}}.',
    'scorer-forgot-tv': 'In the celebration, Nusrat forgets the TV. Karim’s ticker still shows {{old}}.',
    subscribe: 'Over 16 begins: the app calls match.subscribe(sms). SmsAlert joins Match’s list; Match itself doesn’t change.',
    'subscribe-early': 'The app calls match.subscribe(sms) now, while over 15 still has a ball left.',
    unsubscribe: 'The app calls match.unsubscribe(sms): SmsAlert leaves the list. The next notify() won’t reach it.',
    'null-sms':
      'Rahim’s code sets sms = null. But Match’s observers list still holds its own reference to the same SmsAlert.',
    'l2-ok-1':
      '{{cups}} cups of cha: +{{coins}}! One notify(), and every subscribed screen showed {{score}}. Nusrat only recorded the ball.',
    'l2-ok-2':
      '{{cups}} cups of cha: +{{coins}}! Rahim joined at runtime, right as over 16 began, and paid only for the ball he wanted.',
    'l2-ok-3':
      '{{cups}} cups of cha: +{{coins}}! One unsubscribe() call, and Rahim got no more SMS. Match didn’t change a line.',
    'l2-fail-scorer':
      '😵 The subject should notify, not the client. When Nusrat has to call every screen, one gets forgotten. Match.notify() calls update() on every subscriber, every time.',
    'l2-fail-now':
      '😵 Rahim subscribed too early, so he paid for over 15 too. An observer gets every notify() from the moment it subscribes: subscribe when you start caring.',
    'l2-fail-never':
      '😵 Match only notifies the observers in its list. SmsAlert never subscribed, so it never heard about the four. Nothing finds out by itself.',
    'l2-fail-nullSms':
      '😵 Throwing away your own variable doesn’t remove the observer from the subject’s list: Match still held the SmsAlert. Always unsubscribe(), or the subject keeps calling it.',
    'level2-done':
      'Level complete! Match never named a screen: it notified a list of observers, and screens joined and left with subscribe() and unsubscribe().',

    // Level 3: a new observer
    'build-q1':
      'The Para Cricket BD page wants to post about the match. First: what must the new PagePoster class implement?',
    'wrong-q1-extend':
      'PagePoster isn’t a kind of Match; it only wants to hear about the score. A subclass of Match would be a second scoreboard, not a listener.',
    'wrong-q1-own':
      'Then Match would have to know about post(): that is the level 1 problem again. Match only calls update(score), so every observer has that one method.',
    'build-q2':
      'Right: PagePoster implements ScoreObserver, and its update(score) posts only wickets and sixes. Now: what changes in Match?',
    'wrong-q2-addCall':
      'notify() already calls update() on everyone in the list. Naming the page inside Match would tie Match to it again.',
    'wrong-q2-addList':
      'A PagePoster is a ScoreObserver, so the same observers list can hold it. One list, any kind of observer.',
    'build-ready':
      'Done: PagePoster is 1 new class. Match: 0 lines, ScoreApp, SmsAlert and TvTicker: 0 lines. Press “Subscribe the page”.',
    'build-done': 'The page is built. Press Play: it subscribes, then hears about the next ball like every other screen.',
    'idle3-1': 'The page is about to subscribe, then a ball is coming. Press Play.',
    'idle3-2': 'Just a single is coming. Press Play and watch what the page does with it.',
    'idle3-3': 'Last ball, 6 to win. Press Play.',
    'w-subscribe': 'The app calls match.subscribe(page): PagePoster joins the list. That is the only new line outside PagePoster.',
    'page-post': 'PagePoster.update(score): {{lastName}}! Its own rule says post it: “{{post}}”.',
    'page-skip':
      'PagePoster.update(score): just {{lastName}}, so the page skips it. The filter lives inside the observer; Match still just notifies.',
    'l3-done-1': '{{cups}} cups of cha: +{{coins}}! The page posted the wicket. Match didn’t change a line to make that happen.',
    'l3-done-2': '{{cups}} cups of cha: +{{coins}}! Every screen got the single; the page decided for itself not to post it.',
    'l3-done-3':
      '{{cups}} cups of cha: +{{coins}}! SIX! Mirpur Tigers win the final, and every subscribed screen knew it at once.',
    'level3-done':
      'You finished the game! Match notifies a list of observers; screens subscribe and unsubscribe at runtime, and a new screen is just one new class.',
  },

  codeComments: {
    score: 'The data every screen receives',
    observer: 'Observer: all Match knows about a screen',
    subject: 'Subject: lets observers join, leave, and be told',
    concreteSubject: 'ConcreteSubject: the match holds the score',
    list: 'just a list: no screen is named here',
    stateChanges: 'the state changes in one place…',
    thenTell: '…then everyone who subscribed is told',
    fanOut: 'one call per subscriber: the fan-out',
    concreteObservers: 'ConcreteObservers: each screen reacts its own way',
    twoTaka: 'Rahim pays ৳2 per SMS',
    client: 'Client: wire up the screens, then score',
    startSubs: 'Mitu’s app and Karim’s TV subscribe',
    scorerTaps: 'Nusrat records the ball',
    rahimJoins: 'Rahim joins at runtime',
    rahimLeaves: 'and leaves: Match never changes',
    withoutIntro: 'No pattern: Match calls every screen by name',
    knowsEvery: 'Match knows every screen’s class',
    hardCoded: 'hard-coded, one call per screen',
    rahimPays: 'to stop Rahim’s SMS, edit this line',
    forgetOne: 'forget a call: that screen shows an old score',
    withoutNext: 'A new page or a new LED screen? Edit Match again',
    withAdd: 'A new observer: one new class',
    newClass: 'it only needs update(score)',
    ownFilter: 'its own rule: wickets and sixes only',
    matchSame: 'Match: not a line edited',
    othersSame: 'the other screens: unchanged',
    oneLine: 'the only new line: subscribe it',
    wicketBall: 'a wicket: the page posts it',
    withZero: 'Old code edited: 0 lines',
  },

  compare: {
    without: {
      title: 'Match calls every screen by name',
      points: [
        'Match holds a field for each screen class (ScoreApp, SmsAlert, TvTicker) and calls each one’s own method.',
        'Forget one call and that screen silently shows an old score.',
        'Stopping one person’s SMS means editing and redeploying Match, mid-match.',
        'A new screen, or a swapped one (an LED with flash()), means editing Match again.',
      ],
    },
    with: {
      title: 'Match notifies whoever subscribed',
      points: [
        'Match keeps a list of ScoreObservers and only knows their update(score) method.',
        'One notify() fans the new score out to every subscriber, every ball.',
        'Screens join and leave at runtime with subscribe() and unsubscribe(); Match doesn’t change.',
        'A new screen is one new class with update(score); it can even filter for itself (wickets and sixes only).',
      ],
    },
    benefit:
      'Observer decouples the thing that changes from the things that react to it: the subject only knows an interface, so you can add, remove or swap observers at runtime without touching it, and nobody can forget to pass the news on.',
    whenToUse: [
      'A change in one object must reach several others, and which ones can change while the program runs (subscriptions, alerts, live dashboards).',
      'You want the subject to stay unaware of the concrete classes reacting to it, e.g. a model and its views, or events in a UI.',
      'Each listener should decide for itself what to do with the news. (Watch out: unsubscribe what you no longer need, or the subject keeps it alive and keeps calling it.)',
    ],
  },
} satisfies PatternContent

export type ObserverContent = typeof en
