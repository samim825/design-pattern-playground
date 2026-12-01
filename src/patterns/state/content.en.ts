import type { PatternContent } from '@/types/pattern'

export const en = {
  title: 'State',
  tagline: 'Same button, different answer: the trip asks its current state object what a button should do right now.',
  intent:
    'Let an object change its behaviour when its internal state changes, as if it changed its class. Each state is its own object that decides what every request does in that state, and the context (the trip) simply delegates to whichever state object it holds right now.',

  scenario: {
    title: 'Nusrat’s bike ride from Dhanmondi 27 to Banani',
    paragraphs: [
      'Nusrat opens Ghuri, a bike-ride app, and requests a ride from Dhanmondi 27 to Banani. The fare is ৳180. Karim, a Ghuri rider on his motorbike, accepts the request and heads for the pickup point. The app shows the same buttons all the way: Accept, Arrived, Start trip, Finish and Cancel.',
      'But what a button may do depends on where the trip is. Cancel is free while the trip is only Requested, costs ৳50 once Karim has accepted and is on the way, and is not allowed during the ride. Finish only makes sense on the trip; pressed on a trip that is still Requested, it must do nothing, not charge Nusrat ৳180 for a ride that never happened.',
      'If every button handler checks a status string with its own if/else, those checks get copied into every method and one of them is always missing. The State pattern turns each status into an object (Requested, Accepted, OnTrip…) that knows its own rules, and the Trip just passes every button press to the state it holds right now.',
    ],
    problem:
      'When an object behaves differently in each status, a status field plus if/else in every method spreads the same rules across all handlers: a check forgotten in one method lets an illegal action through (a charge for a ride that never happened), a new rule must be added in the right branch of the right method, and every new status means editing all of them.',
  },

  visual: {
    // Game HUD
    levelsLabel: 'Game levels',
    levelLabel: 'Level {{n}}',
    level1Title: 'Check the status by hand',
    level2Title: 'Let the state decide',
    level3Title: 'A new state: Waiting for rider',
    level1Goal:
      'No pattern yet: Trip has a status string, and every button method checks it with its own if/else. Choose what one method checks, then watch the presses arrive.',
    level2Goal:
      'Now Trip holds a state object and passes every press to it. Choose which object decides, and watch the state switch, or refuse.',
    level3Goal:
      'Ghuri adds a waiting charge: once Karim arrives, waiting more than 5 minutes costs ৳20, and a no-show costs ৳70. Build WaitingForRider as a new state, then run three pickups.',
    locked: 'Locked',
    earned: 'Fair fares collected',
    restart: 'Restart game',
    turnOf: 'Trip {{n}}/{{total}}',

    // The story
    appName: 'Ghuri app',
    clientWho: 'The Ghuri app’s buttons, pressed by Karim or Nusrat',
    tripWho: 'Nusrat · Dhanmondi 27 → Banani · {{fare}}',
    whoKarim: 'Karim (driver)',
    whoNusrat: 'Nusrat (rider)',
    whoJamal: 'Jamal (another driver)',
    whoGlitch: 'Karim’s old, laggy app',
    pressedBy: '{{who}}: {{btn}}',
    btnAccept: 'Accept',
    btnArrive: 'Arrived',
    btnStart: 'Start trip',
    btnFinish: 'Finish',
    btnCancel: 'Cancel',
    driverLabel: 'Driver',
    noDriver: 'nobody yet',
    paidLabel: 'Nusrat paid',
    handlersLabel: 'Each method checks the status itself',
    checksCount: '{{n}} status checks, copied across 4 methods',
    noCheck: 'no check!',
    delegatesNote: 'Every button → state.button(this). Trip itself decides nothing.',
    ownIfChip: 'if (status is accepted) charge(50)',
    statesLabel: 'State objects (one is current)',
    currentTag: 'current',
    notAllowed: 'not allowed now',
    ruleTo: '{{btn}} → {{to}}',
    ruleFee: '{{btn}} → {{fee}}, {{to}}',
    ruleWait: '{{btn}} → OnTrip (+{{fee}} after 5 min)',
    rulePing: '{{btn}} → 🔔 ping Nusrat',
    ruleNone: 'every button: not allowed now',
    waited: '⏱ waited {{min}} min',
    newTag: 'new',
    editedTag: '1 line changed',
    notBuilt: 'not built yet',
    stateIfaceNote: 'accept · arrive · start · finish · cancel',
    baseNote: 'default for every button: not allowed now',
    chargeBubble: 'trip.charge({{fee}})',
    pingBubble: '🔔 “Karim is here!”',

    // Roles and nodes
    clientRole: 'Client',
    contextRole: 'Context',
    noPatternRole: 'No pattern',
    stateRole: 'ConcreteState',
    stateIfaceRole: 'State',
    baseRole: 'Base class',

    // Reactions
    reactStolen: '😠 Karim: “I accepted first, and I’m nearly there! Why is Jamal coming?”',
    reactBogus: '😤 Nusrat: “{{paid}} for a ride that never happened?!”',
    reactIgnored: '😕 Karim: “I’m at Dhanmondi 27. Where is the rider?” Nusrat: “I cancelled!”',
    reactGhost: '😕 Karim: “The app still says Accepted, so here I am. Where is she?”',
    reactUnpaid: '😩 Karim: “We’re in Banani, but Finish did nothing. My ৳180!”',

    // Situations
    situationLabel: 'Situation',
    'sit1-1':
      'Nusrat requests a ride. Karim taps Accept. A second later Jamal, another driver nearby, taps Accept on the same request.',
    'sit1-2':
      'Next morning Nusrat requests again. Before anyone accepts, Karim’s old, laggy app sends a stray Finish from yesterday’s trip.',
    'sit1-3':
      'New company rule: after a driver accepts, cancelling costs ৳50. Karim accepts, then Nusrat finds a rickshaw and presses Cancel.',
    'sit2-1': 'Karim accepts Nusrat’s request and rides toward Dhanmondi 27. Then Nusrat presses Cancel.',
    'sit2-2':
      'A new request, nobody has accepted yet. Karim’s laggy app sends a stray Finish, then Nusrat gives up and cancels.',
    'sit2-3': 'Karim has accepted and picked Nusrat up. He presses Start trip, and Finish at Banani.',
    'sit3-1': 'Karim arrives at Dhanmondi 27. Nusrat comes down after 7 minutes, and Karim starts the trip.',
    'sit3-2': 'Karim arrives and waits 10 minutes. Nusrat doesn’t answer her phone, so Karim cancels.',
    'sit3-3': 'Karim arrives, Nusrat is down in 2 minutes. Start, then Finish at Banani.',

    // Questions and choices
    yourChoice: 'Your choice',
    'ask1-1': 'What must accept() check before it hands the trip to a driver?',
    'ask1-2': 'finish() charges the ৳180 fare. What must it check first?',
    'ask1-3': 'Where does the new ৳50 rule go?',
    'ask2-1': 'Nusrat cancels after Karim accepted. Which code decides the ৳50 fee?',
    'ask2-2': 'Who decides whether Finish is allowed right now?',
    'ask2-3': 'Who moves the trip from Accepted to OnTrip?',
    optGuardAccept: 'if (status is requested): only a waiting request can be accepted',
    optNoGuard: 'Nothing: whoever taps Accept gets the trip',
    optFinishCheck: 'if (status is onTrip), else ignore the press',
    optFinishNoCheck: 'Nothing: if Finish was pressed, the ride is over',
    optCancelFee: 'A new else-if in cancel(): status accepted → charge ৳50',
    optCancelFree: 'Nowhere: cancel() already has its if for requested',
    optInState: 'Accepted.cancel(): the Accepted state object',
    optInTrip: 'Trip.cancel(): an if on the status inside Trip',
    optStateDecides: 'The current state object: Trip just passes the press on',
    optAppJumps: 'The app: on Finish it charges ৳180 and sets Completed itself',
    optAcceptedStart: 'Accepted.start(): it calls trip.setState(new OnTrip())',
    optNobody: 'Nobody: OnTrip notices the bike moving',

    // Result
    resultPaid: 'Fair trip: {{coins}} collected!',
    resultSafe: 'Fair trip: nobody was charged by mistake.',
    resultStolen: 'Two drivers, one rider: Karim lost the trip he accepted!',
    resultBogus: 'Nusrat was charged for a ride that never happened!',
    resultIgnored: 'Cancel did nothing: Karim rode to an empty pickup!',
    resultGhost: 'Charged, but still Accepted: Karim rode to an empty pickup!',
    resultUnpaid: 'The ride happened, but Finish was refused: Karim lost ৳180!',

    // Builder (level 3)
    builderTitle: 'Build WaitingForRider',
    builderStep1: 'Step 1 · What is WaitingForRider?',
    builderStep2: 'Step 2 · What changes in the old code?',
    q1: 'Karim has arrived and waits for Nusrat. Start and Cancel now follow new rules. What must WaitingForRider be?',
    q1State: 'A new TripState: extend BaseState, override start() and cancel()',
    q1TripIf: 'Not a class: add if (waiting) checks to Trip’s methods',
    q1SubTrip: 'A subclass of Trip: class WaitingTrip extends Trip',
    q2: 'WaitingForRider is written. What do you change in the classes that already exist?',
    q2OneLine: 'Only Accepted.arrive(): one line, setState(new WaitingForRider())',
    q2EveryState: 'Every state class gets a new waiting case',
    q2TripToo: 'Trip gets a waiting field and a new method',
    editsLine: 'WaitingForRider: 1 new class',
    oldCodeLine: 'Accepted: 1 line (the transition) · Trip: 0 lines · other states: 0 lines',
    flyIn: 'Put it on the road',

    // Turn
    playButton: 'Play',
    nextTurn: 'Next trip',
    finishLevel: 'Finish level',
    tryAgain: 'Try again',

    // Level end
    levelDone: 'Level {{n}} complete!',
    nextLevel: 'Next level',
    replayLevel: 'Play this level again',
    playAgain: 'Play again from level 1',
    l1Teaser:
      'Every rule worked, but only because you remembered the right if in the right method. The status checks are now copied across accept(), start(), finish() and cancel(), and cancel() still has nothing for onTrip. Next, Ghuri wants a waiting charge at the pickup. Another branch in every method?',
    l2Summary:
      'Trip never checked a status. It held one state object and passed every press to it. Each state knew its own rules: Requested cancels for free, Accepted charges ৳50, OnTrip charges the fare, and a press that doesn’t fit was refused by default.',
    recapTitle: 'What you learned',
    recap1:
      'Without State, every method checks a status string with its own if/else: forget one check and an illegal action slips through (a ৳180 charge for no ride), and each new rule means finding the right branch in the right method.',
    recap2:
      'State: the Context (Trip) holds a state object and delegates every request to it. Each ConcreteState decides what each button does, and switches the trip with setState(); anything it doesn’t allow is refused by default.',
    recap3:
      'A new state (WaitingForRider) is one new class with its own rules. Only the transition into it changed: 1 line in Accepted. Trip: 0 lines, the other states: 0 lines.',

    whatsHappening: "What's happening",
    note: 'Ghuri, the people, the fares and the fees are made up for this example.',
  },

  steps: {
    // Level 1: no pattern
    tutorial:
      'No pattern yet: Trip keeps a status string, and every method checks it by hand. The right answer is already picked: accept() checks that the trip is still requested. Press Play and watch two drivers tap Accept.',
    'idle1-1': 'Two drivers are about to tap Accept on the same request. What must accept() check?',
    'idle1-2': 'A stray Finish is coming for a trip nobody has accepted. What must finish() check?',
    'idle1-3': 'After acceptance, cancelling should cost ৳50. Where does that rule go?',
    picked1: 'You picked: {{choice}}. Press Play and watch the presses arrive.',
    'l1-press': '{{who}} presses {{btn}}: the app calls trip.{{method}}().',
    'l1-accept-ok':
      'accept() checks the status string itself: it is requested, so {{driver}} gets the trip, and status becomes accepted.',
    'l1-accept-refused':
      'accept() checks again: the status is already accepted, so the tap is ignored. It worked because this method remembered its own if.',
    'l1-accept-stolen':
      'accept() has no check, so it simply overwrites the driver: the trip now belongs to Jamal, while Karim is already on his way.',
    'l1-start-ok': 'start() has its own copy of the check: the status is accepted, so it becomes onTrip.',
    'l1-start-refused': 'start() checks its own copy of the status: not accepted, so nothing happens.',
    'l1-finish-refused':
      'finish() now checks too: the status is requested, not onTrip, so the stray Finish is ignored. No charge.',
    'l1-finish-bogus':
      'finish() has no check: it charges {{fee}} and sets the status to completed. Nobody has even accepted the trip!',
    'l1-finish-ok': 'finish() checks: the status is onTrip, so it charges the {{fee}} fare.',
    'l1-cancel-free': 'cancel() runs its if/else chain: the status is requested, so the trip is cancelled for free.',
    'l1-cancel-fee':
      'cancel() runs its if/else chain: the status is accepted, so the new branch charges {{fee}} and sets cancelled.',
    'l1-cancel-ignored':
      'cancel() only has a branch for requested. The status is accepted, so nothing matches and the press silently does nothing.',
    'react-stolen': 'Two bikes are now heading for the same rider, and Karim loses the trip he accepted first.',
    'react-bogus': 'Nusrat checks her phone: {{paid}} paid for a ride that never happened.',
    'react-ignored': 'Nusrat thinks she cancelled. The trip still says accepted, so Karim rides all the way to Dhanmondi 27.',
    'react-ghost':
      'Trip charged the fee itself, but no state object ran, so nobody called setState(new Cancelled()). Karim is still sent to the pickup.',
    'react-unpaid': 'The ride really happened, but the trip never left Accepted, so Finish was refused. Nobody paid Karim.',
    'l1-ok-1': 'Fair! accept() checked the status, so Jamal’s late tap was ignored and Karim kept the trip.',
    'l1-ok-2': 'Fair! finish() ignored the stray press. That is now the second method with its own copy of the status check.',
    'l1-ok-3':
      'Fair: Karim got {{coins}}. But the ৳50 rule only lives in one branch of cancel(), and cancel() still has nothing for onTrip.',
    'l1-fail-noGuard':
      '😵 Every method must check the status by itself. accept() didn’t, so a second driver stole the trip. With a status string, each method has to remember its own if.',
    'l1-fail-finishNoCheck':
      '😵 finish() trusted the button. Without its own status check it charged ৳180 for a ride that never happened, and the trip was ruined: Karim could not even accept it.',
    'l1-fail-cancelFree':
      '😵 cancel()’s if only knew about requested. A press in any other status falls through the if/else and silently does nothing. Every rule has to be found and added in the right branch.',
    'level1-done':
      'Level complete! Every rule worked, but only because the right if sat in the right method. The status checks are copied across four methods.',

    // Level 2: State
    'idle2-1': 'Karim accepts, then Nusrat cancels. Which code decides the ৳50 fee?',
    'idle2-2': 'A stray Finish arrives for a trip nobody has accepted. Who decides if it is allowed?',
    'idle2-3': 'Karim starts the ride, then finishes at Banani. Who switches the trip to OnTrip?',
    picked2: 'You picked: {{choice}}. Press Play and watch the press travel to the state object.',
    press: '{{who}} presses {{btn}}: the app calls trip.{{method}}().',
    delegate:
      'Trip checks nothing: it calls state.{{method}}(this) on the state object it holds right now, {{state}}.',
    'requested-accept': 'Requested.accept(): a waiting request can be accepted. It calls trip.setState(new Accepted()).',
    'requested-cancel': 'Requested.cancel(): nobody is on the way yet, so cancelling is free. Next state: Cancelled.',
    'accepted-cancel':
      'Accepted.cancel(): Karim is already on his way, so it charges {{fee}}, then switches to Cancelled. The fee rule lives only here.',
    'accepted-start': 'Accepted.start(): the rider is on the bike, so it calls trip.setState(new OnTrip()).',
    'accepted-arrive': 'Accepted.arrive(): it pings Nusrat that Karim is here.',
    'accepted-arrive-new':
      'Accepted.arrive() has one changed line: trip.setState(new WaitingForRider()). That is the only old code that changed.',
    'onTrip-finish': 'OnTrip.finish(): the ride really happened, so it charges the {{fee}} fare and switches to Completed.',
    'waiting-start':
      'WaitingForRider.start(): Nusrat came after {{min}} minutes, more than 5, so it charges a {{fee}} waiting charge, then switches to OnTrip.',
    'waiting-start-free': 'WaitingForRider.start(): only {{min}} minutes, no waiting charge. It switches to OnTrip.',
    'waiting-cancel':
      'WaitingForRider.cancel(): Karim came and waited, so the no-show fee is {{fee}}. Then it switches to Cancelled.',
    wait: 'Trip is now in WaitingForRider. Karim waits at Dhanmondi 27: {{min}} minutes pass.',
    refuse:
      '{{state}} doesn’t override {{method}}(), so the default from BaseState runs: not allowed now. Nothing changes, nobody is charged.',
    set: 'trip.setState(…): Trip now holds a {{to}} object. From now on, every button goes to it.',
    'own-if':
      'Trip.cancel() checks the status itself and charges {{fee}}, but it never asks the state object, so nobody switches the trip to Cancelled.',
    'app-jump':
      'The Finish button skips the state object: the app charges {{fee}} and calls trip.setState(new Completed()) by itself.',
    'l2-ok-1': 'Fair: {{coins}}! The fee was decided by Accepted, the only object that knows Karim is on his way.',
    'l2-ok-2':
      'Fair! Requested refused the stray Finish without any if in Trip, and cancelled the request for free.',
    'l2-ok-3': 'Fair: {{coins}}! Accepted switched the trip to OnTrip, and OnTrip knew Finish means charging the fare.',
    'l2-fail-inTrip':
      '😵 Put the rule in Trip and you are back to if/else on a status, and the state object never runs: nobody switched to Cancelled. In State, the current state object decides and moves the trip on.',
    'l2-fail-appJumps':
      '😵 The client jumped straight to Completed, so no state object could say “not allowed now”. Buttons must go through Trip to the current state; only the state switches it.',
    'l2-fail-nobody':
      '😵 Objects don’t notice things by themselves. If Accepted.start() doesn’t call trip.setState(new OnTrip()), the trip stays Accepted, and Accepted refuses Finish.',
    'level2-done':
      'Level complete! Trip never checked a status: each state object decided what its buttons do, and moved the trip on with setState().',

    // Level 3: a new state
    'build-q1': 'Ghuri wants a waiting charge at the pickup. First: what is the new WaitingForRider?',
    'wrong-q1-tripIf':
      'That is the level 1 problem again: if (waiting) checks spread across Trip’s methods. A new status becomes a new state object.',
    'wrong-q1-subTrip':
      'It is the same trip, just in another situation. An object can’t change its class at runtime, but Trip can swap the state object it holds.',
    'build-q2':
      'Right: WaitingForRider extends BaseState, so every button it doesn’t mention is refused for free. Now: what changes in the old code?',
    'wrong-q2-everyState':
      'Each state only knows its own transitions. Only the state that leads into WaitingForRider (Accepted, on arrive) needs to know it exists.',
    'wrong-q2-tripToo':
      'Trip already delegates every button to its state object. It doesn’t need to know which states exist.',
    'build-ready':
      'Done: WaitingForRider is 1 new class. Accepted: 1 line (the transition), Trip: 0 lines, other states: 0 lines. Press “Put it on the road”.',
    'build-done': 'WaitingForRider is built. Press Play: Karim arrives, and the trip moves into the new state.',
    'idle3-1': 'Karim is about to arrive, and Nusrat takes 7 minutes. Press Play.',
    'idle3-2': 'Karim arrives and waits 10 minutes. Press Play.',
    'idle3-3': 'Karim arrives, Nusrat is quick this time. Press Play.',
    'l3-done-1': 'Fair: {{coins}} waiting charge! The rule lives only in WaitingForRider.start().',
    'l3-done-2': 'Fair: {{coins}} no-show fee! WaitingForRider.cancel() knew that Karim had come and waited.',
    'l3-done-3': 'Fair: {{coins}}! A quick pickup costs nothing extra, and OnTrip charged the fare as before.',
    'level3-done':
      'You finished the game! Each status is an object with its own rules, Trip just delegates, and a new state is one new class plus one transition.',
  },

  codeComments: {
    stateIface: 'State: one method per app button',
    context: 'Context: the trip holds its current state',
    startsRequested: 'every trip starts as Requested',
    onlySwitch: 'the only place the state changes',
    riderPays: 'Nusrat pays',
    delegates: 'each button is passed to the current state',
    baseState: 'Default for every button: not allowed now',
    concreteStates: 'ConcreteStates: each one knows its own rules',
    freeCancel: 'nobody is on the way yet: free',
    justPing: 'tells Nusrat the driver is here',
    lateFee: 'Karim is on his way: ৳50',
    payFare: 'only a real ride is charged',
    allRefused: 'every button: not allowed now',
    noneStays: 'None means: stay in this state',
    client: 'Client: the app buttons',
    karimAccepts: 'Karim accepts',
    refusedNow: 'free, ৳50 or not allowed: the state decides',
    paysFare: 'charges ৳180 only if the trip is OnTrip',
    withoutIntro: 'No pattern: a status string, checked in every method',
    statusString: 'just a string',
    checkHere: 'a status check here…',
    checkAgain: '…and a copy of it here',
    forgotCheck: 'forgot the check: charges for no ride',
    feeBranch: 'the ৳50 rule: one more branch',
    onTripMissing: 'onTrip? not handled at all',
    everyPress: 'every press runs a different if/else',
    withoutNext: 'A waiting charge? Another branch in every method',
    withAdd: 'A new state: one new class',
    newClass: 'only the buttons it changes',
    waitCharge: 'over 5 minutes: ৳20 waiting charge',
    noShow: 'Karim came and waited: ৳70',
    oneLine: 'the one changed line: the transition',
    restSame: 'start() and cancel(): unchanged',
    tripSame: 'Trip: not a line edited',
    othersSame: 'the other states: unchanged',
    karimArrives: 'Karim arrives: the trip waits',
    withOneLine: 'Old code edited: 1 line (a transition)',
  },

  compare: {
    without: {
      title: 'A status string, checked in every method',
      points: [
        'Trip keeps a status string, and accept(), start(), finish() and cancel() each check it with their own if/else.',
        'Forget the check in one method and an illegal action slips through: ৳180 charged for a ride that never happened.',
        'A new rule (the ৳50 fee) must be added in the right branch of the right method; a press nobody wrote a branch for silently does nothing.',
        'A new status (waiting for the rider) means editing every method again.',
      ],
    },
    with: {
      title: 'Trip delegates to its current state object',
      points: [
        'Each status is a class (Requested, Accepted, OnTrip…) that decides what every button does in that status.',
        'Trip holds one state object and passes every press to it; it never checks a status itself.',
        'Anything a state doesn’t allow is refused by default, so an illegal press can’t charge anyone.',
        'A new state is one new class; only the transition into it changes (1 line in Accepted).',
      ],
    },
    benefit:
      'State puts each status’s rules in one place: the object for that status. The context stays small, illegal actions are refused by default instead of slipping through a missing if, and new states or rules are added without hunting through every method.',
    whenToUse: [
      'An object behaves differently depending on its status, and the same if/else on that status appears in many of its methods (orders, trips, payments, documents in review).',
      'There are clear rules about which actions are allowed in which status, and what the next status is.',
      'New statuses are likely to be added. (For two or three trivial states, a simple enum and switch can be enough.)',
    ],
  },
} satisfies PatternContent

export type StateContent = typeof en
