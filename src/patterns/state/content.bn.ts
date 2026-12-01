import type { DeepPartial } from '@/types/pattern'
import type { StateContent } from './content.en'

// Technical terms stay in English (state, Context, setState, delegate, if/else, status, class, object…).
// Class and method names (Trip, Requested, Accepted, OnTrip, WaitingForRider, accept(), cancel()…) are never translated.
// Never glue a Bangla suffix onto a {{placeholder}} ("{{fee}}-এর" reads wrong); rephrase instead.
// Anything missing here falls back to content.en.ts automatically.
export const bn: DeepPartial<StateContent> = {
  title: 'State',
  tagline: 'একই বাটন, ভিন্ন উত্তর: ট্রিপ তার বর্তমান state object-কে জিজ্ঞেস করে, এই মুহূর্তে বাটনটা কী করবে।',
  intent:
    'Object-এর ভেতরের state বদলালে তার আচরণও বদলে যাক, যেন সে নিজের class-টাই বদলে ফেলেছে। প্রতিটা state আলাদা একটা object, যে ঠিক করে সেই state-এ কোন request কী করবে; আর context (ট্রিপ) শুধু এই মুহূর্তে যে state object ধরে আছে, তাকেই কাজটা delegate করে।',

  scenario: {
    title: 'ধানমন্ডি ২৭ থেকে বনানী: নুসরাতের বাইক রাইড',
    paragraphs: [
      'নুসরাত ঘুড়ি নামের একটা বাইক-রাইড অ্যাপ খুলে ধানমন্ডি ২৭ থেকে বনানীর রাইড চায়। ভাড়া ৳১৮০। ঘুড়ির রাইডার করিম তার মোটরবাইক নিয়ে রিকোয়েস্টটা অ্যাকসেপ্ট করে পিকআপ পয়েন্টের দিকে রওনা দেয়। পুরো সময় অ্যাপে একই বাটনগুলো থাকে: অ্যাকসেপ্ট, পৌঁছে গেছি, রাইড শুরু, শেষ আর ক্যানসেল।',
      'কিন্তু কোন বাটন কী করতে পারবে, সেটা নির্ভর করে ট্রিপ এখন কোথায় আছে তার ওপর। শুধু Requested থাকা অবস্থায় ক্যানসেল ফ্রি, করিম অ্যাকসেপ্ট করে রওনা দিলে ক্যানসেল করতে লাগে ৳৫০, আর রাইড চলার সময় ক্যানসেল চলবেই না। "শেষ" বাটনের মানে আছে শুধু রাইডের মধ্যে; ট্রিপ এখনো Requested থাকলে এটা চাপলে কিছুই হওয়ার কথা না, যে রাইড হয়ইনি তার জন্য নুসরাতের কাছ থেকে ৳১৮০ কাটা তো একদমই না।',
      'প্রতিটা বাটনের handler যদি নিজের if/else দিয়ে একটা status string চেক করে, তাহলে সেই চেকগুলো সব method-এ কপি হয়, আর কোনো না কোনোটায় একটা চেক সবসময় বাদ পড়ে। State প্যাটার্নে প্রতিটা status হয়ে যায় একটা object (Requested, Accepted, OnTrip…), যে নিজের নিয়ম নিজে জানে; আর Trip শুধু প্রতিটা বাটন চাপা এই মুহূর্তের state-এর কাছে পাঠিয়ে দেয়।',
    ],
    problem:
      'একটা object প্রতিটা status-এ আলাদা আচরণ করলে, একটা status field আর প্রতিটা method-এ if/else রাখলে একই নিয়ম সব handler-এ ছড়িয়ে পড়ে: এক method-এ চেক ভুলে গেলেই অবৈধ কাজ ঢুকে পড়ে (যে রাইড হয়নি তার ভাড়া কাটা), নতুন নিয়ম ঠিক method-এর ঠিক branch-এ বসাতে হয়, আর প্রতিটা নতুন status মানে সবগুলো method আবার এডিট করা।',
  },

  visual: {
    // Game HUD
    levelsLabel: 'গেমের লেভেল',
    levelLabel: 'লেভেল {{n}}',
    level1Title: 'হাতে হাতে status চেক',
    level2Title: 'State-ই ঠিক করুক',
    level3Title: 'নতুন state: রাইডারের অপেক্ষা',
    level1Goal:
      'এখনো কোনো প্যাটার্ন নেই: Trip-এ আছে একটা status string, আর প্রতিটা বাটনের method নিজের if/else দিয়ে সেটা চেক করে। একটা method কী চেক করবে বেছে নিন, তারপর দেখুন বাটন চাপাগুলো কোথায় গিয়ে পড়ে।',
    level2Goal:
      'এখন Trip একটা state object ধরে রাখে আর প্রতিটা বাটন চাপা তার কাছে পাঠিয়ে দেয়। কোন object সিদ্ধান্ত নেবে বেছে নিন, তারপর দেখুন state বদলায়, নাকি না করে দেয়।',
    level3Goal:
      'ঘুড়ি ওয়েটিং চার্জ চালু করছে: করিম পৌঁছানোর পর ৫ মিনিটের বেশি অপেক্ষা করলে ৳২০, আর রাইডার না এলে (no-show) ৳৭০। WaitingForRider-কে নতুন state হিসেবে বানান, তারপর তিনটা পিকআপ চালান।',
    locked: 'বন্ধ',
    earned: 'ন্যায্য ভাড়া আদায়',
    restart: 'গেম আবার শুরু',
    turnOf: 'ট্রিপ {{n}}/{{total}}',

    // The story
    appName: 'ঘুড়ি অ্যাপ',
    clientWho: 'ঘুড়ি অ্যাপের বাটন, চাপে করিম বা নুসরাত',
    tripWho: 'নুসরাত · ধানমন্ডি ২৭ → বনানী · {{fare}}',
    whoKarim: 'করিম (ড্রাইভার)',
    whoNusrat: 'নুসরাত (রাইডার)',
    whoJamal: 'জামাল (আরেক ড্রাইভার)',
    whoGlitch: 'করিমের পুরোনো, ধীর অ্যাপ',
    pressedBy: '{{who}}: {{btn}}',
    btnAccept: 'অ্যাকসেপ্ট',
    btnArrive: 'পৌঁছে গেছি',
    btnStart: 'রাইড শুরু',
    btnFinish: 'শেষ',
    btnCancel: 'ক্যানসেল',
    driverLabel: 'ড্রাইভার',
    noDriver: 'এখনো কেউ না',
    paidLabel: 'নুসরাত দিল',
    handlersLabel: 'প্রতিটা method নিজেই status চেক করে',
    checksCount: '{{n}}টা status চেক, ৪টা method-এ কপি করা',
    noCheck: 'কোনো চেক নেই!',
    delegatesNote: 'প্রতিটা বাটন → state.button(this)। Trip নিজে কিছুই ঠিক করে না।',
    ownIfChip: 'if (status is accepted) charge(50)',
    statesLabel: 'State object-গুলো (একটা বর্তমান)',
    currentTag: 'বর্তমান',
    notAllowed: 'এখন চলবে না',
    ruleTo: '{{btn}} → {{to}}',
    ruleFee: '{{btn}} → {{fee}}, {{to}}',
    ruleWait: '{{btn}} → OnTrip (৫ মিনিট পার হলে +{{fee}})',
    rulePing: '{{btn}} → 🔔 নুসরাতকে জানাও',
    ruleNone: 'কোনো বাটনই এখন চলবে না',
    waited: '⏱ অপেক্ষা: {{min}} মিনিট',
    newTag: 'নতুন',
    editedTag: '১ লাইন বদল',
    notBuilt: 'এখনো বানানো হয়নি',
    stateIfaceNote: 'accept · arrive · start · finish · cancel',
    baseNote: 'সব বাটনের ডিফল্ট: এখন চলবে না',
    chargeBubble: 'trip.charge({{fee}})',
    pingBubble: '🔔 “করিম পৌঁছে গেছে!”',

    // Roles and nodes
    clientRole: 'Client',
    contextRole: 'Context',
    noPatternRole: 'প্যাটার্ন নেই',
    stateRole: 'ConcreteState',
    stateIfaceRole: 'State',
    baseRole: 'Base class',

    // Reactions
    reactStolen: '😠 করিম: “আমি আগে অ্যাকসেপ্ট করেছি, প্রায় পৌঁছেও গেছি! জামাল আসছে কেন?”',
    reactBogus: '😤 নুসরাত: “রাইডই হলো না, অথচ কাটল {{paid}}!”',
    reactIgnored: '😕 করিম: “আমি ধানমন্ডি ২৭-এ দাঁড়িয়ে। রাইডার কই?” নুসরাত: “আমি তো ক্যানসেল করেছি!”',
    reactGhost: '😕 করিম: “অ্যাপে তো এখনো Accepted, তাই চলে এলাম। উনি কোথায়?”',
    reactUnpaid: '😩 করিম: “বনানী পৌঁছে গেলাম, অথচ শেষ চাপলে কিছুই হলো না। আমার ৳১৮০!”',

    // Situations
    situationLabel: 'পরিস্থিতি',
    'sit1-1':
      'নুসরাত রাইড চাইল। করিম অ্যাকসেপ্ট চাপল। এক সেকেন্ড পরে কাছের আরেক ড্রাইভার জামালও একই রিকোয়েস্টে অ্যাকসেপ্ট চাপল।',
    'sit1-2':
      'পরদিন সকালে নুসরাত আবার রাইড চাইল। কেউ অ্যাকসেপ্ট করার আগেই করিমের পুরোনো, ধীর অ্যাপ গতকালের ট্রিপের একটা উল্টাপাল্টা "শেষ" পাঠিয়ে দিল।',
    'sit1-3':
      'কোম্পানির নতুন নিয়ম: ড্রাইভার অ্যাকসেপ্ট করার পর ক্যানসেল করলে ৳৫০। করিম অ্যাকসেপ্ট করল, তারপর নুসরাত একটা রিকশা পেয়ে ক্যানসেল চাপল।',
    'sit2-1': 'করিম নুসরাতের রিকোয়েস্ট অ্যাকসেপ্ট করে ধানমন্ডি ২৭-এর দিকে রওনা দিল। তারপর নুসরাত ক্যানসেল চাপল।',
    'sit2-2':
      'নতুন রিকোয়েস্ট, কেউ এখনো অ্যাকসেপ্ট করেনি। করিমের ধীর অ্যাপ একটা উল্টাপাল্টা "শেষ" পাঠাল, তারপর নুসরাত হাল ছেড়ে ক্যানসেল করল।',
    'sit2-3': 'করিম অ্যাকসেপ্ট করে নুসরাতকে তুলে নিয়েছে। সে "রাইড শুরু" চাপবে, আর বনানীতে গিয়ে "শেষ"।',
    'sit3-1': 'করিম ধানমন্ডি ২৭-এ পৌঁছাল। নুসরাত নামল ৭ মিনিট পরে, তারপর করিম রাইড শুরু করল।',
    'sit3-2': 'করিম পৌঁছে ১০ মিনিট অপেক্ষা করল। নুসরাত ফোন ধরছে না, তাই করিম ক্যানসেল করল।',
    'sit3-3': 'করিম পৌঁছাল, নুসরাত ২ মিনিটেই নেমে এল। রাইড শুরু, তারপর বনানীতে শেষ।',

    // Questions and choices
    yourChoice: 'আপনার পছন্দ',
    'ask1-1': 'ট্রিপটা কোনো ড্রাইভারকে দেওয়ার আগে accept() কী চেক করবে?',
    'ask1-2': 'finish() ৳১৮০ ভাড়া কাটে। তার আগে কী চেক করা দরকার?',
    'ask1-3': 'নতুন ৳৫০-এর নিয়মটা কোথায় বসবে?',
    'ask2-1': 'করিম অ্যাকসেপ্ট করার পর নুসরাত ক্যানসেল করল। ৳৫০ ফি কোন কোড ঠিক করবে?',
    'ask2-2': 'এই মুহূর্তে "শেষ" চলবে কি না, কে ঠিক করবে?',
    'ask2-3': 'ট্রিপকে Accepted থেকে OnTrip-এ কে নেবে?',
    optGuardAccept: 'if (status is requested): শুধু অপেক্ষায় থাকা রিকোয়েস্টই অ্যাকসেপ্ট হবে',
    optNoGuard: 'কিছুই না: যে অ্যাকসেপ্ট চাপবে, ট্রিপ তার',
    optFinishCheck: 'if (status is onTrip), নইলে চাপাটা উপেক্ষা করো',
    optFinishNoCheck: 'কিছুই না: শেষ চাপা মানেই রাইড শেষ',
    optCancelFee: 'cancel()-এ নতুন একটা else-if: status accepted → ৳৫০ কাটো',
    optCancelFree: 'কোথাও না: cancel()-এ তো requested-এর if আছেই',
    optInState: 'Accepted.cancel(): Accepted state object',
    optInTrip: 'Trip.cancel(): Trip-এর ভেতরে status-এর ওপর একটা if',
    optStateDecides: 'বর্তমান state object: Trip শুধু চাপাটা পৌঁছে দেয়',
    optAppJumps: 'অ্যাপ: শেষ চাপলে নিজেই ৳১৮০ কাটে আর Completed বসিয়ে দেয়',
    optAcceptedStart: 'Accepted.start(): সে trip.setState(new OnTrip()) ডাকে',
    optNobody: 'কেউ না: বাইক চলতে শুরু করলে OnTrip নিজেই টের পাবে',

    // Result
    resultPaid: 'ন্যায্য ট্রিপ: {{coins}} আদায়!',
    resultSafe: 'ন্যায্য ট্রিপ: ভুল করে কারও টাকা কাটেনি।',
    resultStolen: 'দুই ড্রাইভার, এক রাইডার: করিম নিজের অ্যাকসেপ্ট করা ট্রিপটাই হারাল!',
    resultBogus: 'যে রাইড হয়নি, তার টাকা কাটা গেল নুসরাতের!',
    resultIgnored: 'ক্যানসেল কিছুই করল না: করিম ফাঁকা পিকআপে গিয়ে হাজির!',
    resultGhost: 'টাকা কাটল, তবু Accepted রয়ে গেল: করিম ফাঁকা পিকআপে হাজির!',
    resultUnpaid: 'রাইড হলো, কিন্তু শেষ চাপা না হয়ে গেল: করিম ৳১৮০ হারাল!',

    // Builder (level 3)
    builderTitle: 'WaitingForRider বানান',
    builderStep1: 'ধাপ ১ · WaitingForRider আসলে কী?',
    builderStep2: 'ধাপ ২ · পুরোনো কোডে কী বদলাবে?',
    q1: 'করিম পৌঁছে নুসরাতের জন্য অপেক্ষা করছে। এখন রাইড শুরু আর ক্যানসেল নতুন নিয়মে চলবে। WaitingForRider কী হওয়া উচিত?',
    q1State: 'নতুন একটা TripState: BaseState extend করে, শুধু start() আর cancel() override',
    q1TripIf: 'class না: Trip-এর method-গুলোতে if (waiting) চেক যোগ',
    q1SubTrip: 'Trip-এর subclass: class WaitingTrip extends Trip',
    q2: 'WaitingForRider লেখা শেষ। আগে থেকে থাকা class-গুলোতে কী বদলাবেন?',
    q2OneLine: 'শুধু Accepted.arrive(): এক লাইন, setState(new WaitingForRider())',
    q2EveryState: 'প্রতিটা state class-এ waiting-এর নতুন case',
    q2TripToo: 'Trip-এ একটা waiting field আর নতুন method',
    editsLine: 'WaitingForRider: ১টা নতুন class',
    oldCodeLine: 'Accepted: ১ লাইন (transition) · Trip: ০ লাইন · অন্য state: ০ লাইন',
    flyIn: 'রাস্তায় নামাও',

    // Turn
    playButton: 'চালাও',
    nextTurn: 'পরের ট্রিপ',
    finishLevel: 'লেভেল শেষ',
    tryAgain: 'আবার চেষ্টা',

    // Level end
    levelDone: 'লেভেল {{n}} শেষ!',
    nextLevel: 'পরের লেভেল',
    replayLevel: 'এই লেভেল আবার খেলুন',
    playAgain: 'লেভেল ১ থেকে আবার খেলুন',
    l1Teaser:
      'সব নিয়মই কাজ করল, কিন্তু শুধু এই কারণে যে ঠিক method-এ ঠিক if-টা আপনি মনে রেখেছিলেন। Status চেকগুলো এখন accept(), start(), finish() আর cancel()-এ কপি করা, আর cancel()-এ onTrip-এর জন্য এখনো কিছুই নেই। এরপর ঘুড়ি পিকআপে ওয়েটিং চার্জ চায়। প্রতিটা method-এ আরেকটা branch?',
    l2Summary:
      'Trip একবারও status চেক করেনি। সে একটা state object ধরে রেখেছিল আর প্রতিটা চাপা তার কাছে পাঠিয়েছিল। প্রতিটা state নিজের নিয়ম জানত: Requested ফ্রিতে ক্যানসেল করে, Accepted ৳৫০ কাটে, OnTrip ভাড়া কাটে, আর যে চাপা খাপ খায় না, সেটা ডিফল্টভাবেই না হয়ে যায়।',
    recapTitle: 'যা শিখলেন',
    recap1:
      'State ছাড়া প্রতিটা method নিজের if/else দিয়ে status string চেক করে: একটা চেক ভুললেই অবৈধ কাজ ঢুকে পড়ে (রাইড ছাড়াই ৳১৮০ কাটা), আর প্রতিটা নতুন নিয়মের জন্য ঠিক method-এর ঠিক branch খুঁজতে হয়।',
    recap2:
      'State: Context (Trip) একটা state object ধরে রাখে আর প্রতিটা request তাকে delegate করে। প্রতিটা ConcreteState ঠিক করে কোন বাটন কী করবে, আর setState() দিয়ে ট্রিপকে পরের state-এ নেয়; যা সে অনুমতি দেয় না, সেটা ডিফল্টভাবেই না।',
    recap3:
      'নতুন state (WaitingForRider) মানে নিজের নিয়ম নিয়ে একটা নতুন class। বদলেছে শুধু তার দিকে যাওয়ার transition: Accepted-এ ১ লাইন। Trip: ০ লাইন, অন্য state-গুলো: ০ লাইন।',

    whatsHappening: 'কী হচ্ছে',
    note: 'ঘুড়ি, মানুষগুলো, ভাড়া আর ফি সবই এই উদাহরণের জন্য বানানো।',
  },

  steps: {
    // Level 1: no pattern
    tutorial:
      'এখনো কোনো প্যাটার্ন নেই: Trip একটা status string রাখে, আর প্রতিটা method হাতে হাতে সেটা চেক করে। সঠিক উত্তর আগে থেকেই বাছা আছে: accept() চেক করে ট্রিপটা এখনো requested কি না। চালাও চাপুন, আর দেখুন দুই ড্রাইভার অ্যাকসেপ্ট চাপলে কী হয়।',
    'idle1-1': 'একই রিকোয়েস্টে দুই ড্রাইভার অ্যাকসেপ্ট চাপতে যাচ্ছে। accept() কী চেক করবে?',
    'idle1-2': 'কেউ অ্যাকসেপ্ট করেনি এমন ট্রিপে একটা উল্টাপাল্টা "শেষ" আসছে। finish() কী চেক করবে?',
    'idle1-3': 'অ্যাকসেপ্টের পর ক্যানসেল করলে ৳৫০ লাগবে। নিয়মটা কোথায় বসবে?',
    picked1: 'আপনার পছন্দ: {{choice}}। চালাও চাপুন, আর দেখুন চাপাগুলো কোথায় গিয়ে পড়ে।',
    'l1-press': '{{who}} চাপল "{{btn}}": অ্যাপ ডাকল trip.{{method}}()।',
    'l1-accept-ok':
      'accept() নিজেই status string চেক করে: এটা requested, তাই ট্রিপ পেল {{driver}}, আর status হলো accepted।',
    'l1-accept-refused':
      'accept() আবার চেক করে: status তো আগেই accepted, তাই এই চাপা উপেক্ষা করা হলো। কাজ হলো, কারণ এই method নিজের if-টা মনে রেখেছিল।',
    'l1-accept-stolen':
      'accept()-এ কোনো চেক নেই, তাই সে সোজা ড্রাইভার বদলে দেয়: ট্রিপ এখন জামালের, অথচ করিম আগেই রওনা দিয়েছে।',
    'l1-start-ok': 'start()-এ আছে চেকের নিজস্ব কপি: status accepted, তাই সেটা হলো onTrip।',
    'l1-start-refused': 'start() নিজের কপি দিয়ে status চেক করে: accepted না, তাই কিছুই হলো না।',
    'l1-finish-refused':
      'finish()-ও এখন চেক করে: status হলো requested, onTrip না, তাই উল্টাপাল্টা "শেষ" উপেক্ষা হলো। কোনো টাকা কাটেনি।',
    'l1-finish-bogus':
      'finish()-এ কোনো চেক নেই: সে {{fee}} কেটে status বানিয়ে দেয় completed। অথচ কেউ ট্রিপটা অ্যাকসেপ্টই করেনি!',
    'l1-finish-ok': 'finish() চেক করে: status onTrip, তাই ভাড়া কাটে, {{fee}}।',
    'l1-cancel-free': 'cancel() তার if/else চেইন চালায়: status requested, তাই ফ্রিতেই ট্রিপ ক্যানসেল।',
    'l1-cancel-fee':
      'cancel() তার if/else চেইন চালায়: status accepted, তাই নতুন branch-টা কাটে {{fee}}, তারপর বসায় cancelled।',
    'l1-cancel-ignored':
      'cancel()-এ branch আছে শুধু requested-এর জন্য। Status এখন accepted, তাই কিছুই মেলে না, চাপাটা চুপচাপ হারিয়ে যায়।',
    'react-stolen': 'এখন দুটো বাইক একই রাইডারের দিকে ছুটছে, আর আগে অ্যাকসেপ্ট করেও করিম ট্রিপটা হারাল।',
    'react-bogus': 'নুসরাত ফোন দেখে: যে রাইড হয়নি, তার জন্য কাটা গেছে {{paid}}।',
    'react-ignored': 'নুসরাত ভাবছে ক্যানসেল হয়ে গেছে। ট্রিপে এখনো accepted, তাই করিম পুরো পথ পেরিয়ে ধানমন্ডি ২৭-এ হাজির।',
    'react-ghost':
      'Trip নিজেই ফি কেটেছে, কিন্তু কোনো state object চলেনি, তাই কেউ setState(new Cancelled()) ডাকেনি। করিমকে এখনো পিকআপে পাঠানো হচ্ছে।',
    'react-unpaid': 'রাইড সত্যিই হয়েছে, কিন্তু ট্রিপ কখনো Accepted ছাড়েনি, তাই "শেষ" না হয়ে গেল। করিমকে কেউ টাকা দিল না।',
    'l1-ok-1': 'ন্যায্য! accept() status চেক করেছে, তাই জামালের দেরির চাপা উপেক্ষা হলো আর ট্রিপ করিমেরই থাকল।',
    'l1-ok-2': 'ন্যায্য! finish() উল্টাপাল্টা চাপাটা উপেক্ষা করল। তবে এখন এটা দ্বিতীয় method, যার ভেতরে status চেকের নিজস্ব কপি।',
    'l1-ok-3':
      'ন্যায্য: করিম পেল {{coins}}। কিন্তু ৳৫০-এর নিয়ম থাকল শুধু cancel()-এর একটা branch-এ, আর cancel()-এ onTrip-এর জন্য এখনো কিছুই নেই।',
    'l1-fail-noGuard':
      '😵 প্রতিটা method-কে নিজে নিজে status চেক করতে হয়। accept() করেনি, তাই আরেক ড্রাইভার ট্রিপটা নিয়ে গেল। Status string থাকলে প্রতিটা method-কে নিজের if মনে রাখতে হয়।',
    'l1-fail-finishNoCheck':
      '😵 finish() বাটনকে অন্ধভাবে বিশ্বাস করল। নিজের status চেক না থাকায় যে রাইড হয়নি তার জন্য ৳১৮০ কাটল, আর ট্রিপটাও নষ্ট হলো: করিম আর অ্যাকসেপ্টই করতে পারল না।',
    'l1-fail-cancelFree':
      '😵 cancel()-এর if শুধু requested চিনত। অন্য যেকোনো status-এ চাপা if/else পেরিয়ে চুপচাপ হারিয়ে যায়। প্রতিটা নিয়ম খুঁজে খুঁজে ঠিক branch-এ বসাতে হয়।',
    'level1-done':
      'লেভেল শেষ! সব নিয়ম কাজ করল, কিন্তু শুধু ঠিক method-এ ঠিক if থাকার কারণে। Status চেকগুলো এখন চারটা method-এ কপি করা।',

    // Level 2: State
    'idle2-1': 'করিম অ্যাকসেপ্ট করবে, তারপর নুসরাত ক্যানসেল। ৳৫০ ফি কোন কোড ঠিক করবে?',
    'idle2-2': 'কেউ অ্যাকসেপ্ট করেনি এমন ট্রিপে একটা উল্টাপাল্টা "শেষ" আসছে। এটা চলবে কি না, কে ঠিক করবে?',
    'idle2-3': 'করিম রাইড শুরু করবে, তারপর বনানীতে শেষ। ট্রিপকে OnTrip-এ কে নেবে?',
    picked2: 'আপনার পছন্দ: {{choice}}। চালাও চাপুন, আর দেখুন চাপাটা কীভাবে state object পর্যন্ত যায়।',
    press: '{{who}} চাপল "{{btn}}": অ্যাপ ডাকল trip.{{method}}()।',
    delegate:
      'Trip কিছুই চেক করে না: এই মুহূর্তে সে যে state object ধরে আছে, অর্থাৎ {{state}}, তার state.{{method}}(this) ডাকে।',
    'requested-accept': 'Requested.accept(): অপেক্ষায় থাকা রিকোয়েস্ট অ্যাকসেপ্ট করা যায়। সে ডাকে trip.setState(new Accepted())।',
    'requested-cancel': 'Requested.cancel(): এখনো কেউ রওনা দেয়নি, তাই ক্যানসেল ফ্রি। পরের state: Cancelled।',
    'accepted-cancel':
      'Accepted.cancel(): করিম আগেই রওনা দিয়েছে, তাই কাটে {{fee}}, তারপর Cancelled-এ যায়। ফি-র নিয়ম আছে শুধু এখানেই।',
    'accepted-start': 'Accepted.start(): রাইডার বাইকে উঠেছে, তাই সে ডাকে trip.setState(new OnTrip())।',
    'accepted-arrive': 'Accepted.arrive(): নুসরাতকে জানায় যে করিম পৌঁছে গেছে।',
    'accepted-arrive-new':
      'Accepted.arrive()-এ একটা লাইন বদলেছে: trip.setState(new WaitingForRider())। পুরোনো কোডের মধ্যে বদল শুধু এটুকুই।',
    'onTrip-finish': 'OnTrip.finish(): রাইড সত্যিই হয়েছে, তাই ভাড়া কাটে ({{fee}}), তারপর Completed-এ যায়।',
    'waiting-start':
      'WaitingForRider.start(): নুসরাত এসেছে {{min}} মিনিট পরে, ৫-এর বেশি, তাই ওয়েটিং চার্জ কাটে ({{fee}}), তারপর OnTrip-এ যায়।',
    'waiting-start-free': 'WaitingForRider.start(): মাত্র {{min}} মিনিট, কোনো ওয়েটিং চার্জ নেই। সে OnTrip-এ যায়।',
    'waiting-cancel':
      'WaitingForRider.cancel(): করিম এসে অপেক্ষা করেছে, তাই no-show ফি {{fee}}। তারপর Cancelled-এ যায়।',
    wait: 'Trip এখন WaitingForRider-এ। করিম ধানমন্ডি ২৭-এ অপেক্ষা করছে, সময় গেল {{min}} মিনিট।',
    refuse:
      '{{state}} {{method}}() override করেনি, তাই চলে BaseState-এর ডিফল্ট: এখন চলবে না। কিছুই বদলায় না, কারও টাকা কাটে না।',
    set: 'trip.setState(…): Trip এখন ধরে আছে একটা {{to}} object। এখন থেকে প্রতিটা বাটন যাবে এর কাছেই।',
    'own-if':
      'Trip.cancel() নিজেই status চেক করে {{fee}} কেটে নেয়, কিন্তু state object-কে কিছু জিজ্ঞেসই করে না, তাই ট্রিপকে কেউ Cancelled-এ নেয় না।',
    'app-jump':
      '"শেষ" বাটন state object-কে পাশ কাটিয়ে যায়: অ্যাপ নিজেই {{fee}} কাটে আর trip.setState(new Completed()) ডাকে।',
    'l2-ok-1': 'ন্যায্য: {{coins}}! ফি ঠিক করেছে Accepted, একমাত্র object যে জানে করিম রওনা দিয়ে ফেলেছে।',
    'l2-ok-2': 'ন্যায্য! Trip-এ কোনো if ছাড়াই Requested উল্টাপাল্টা "শেষ" না করে দিল, আর রিকোয়েস্টটা ফ্রিতে ক্যানসেল করল।',
    'l2-ok-3': 'ন্যায্য: {{coins}}! Accepted ট্রিপকে OnTrip-এ নিল, আর OnTrip জানত "শেষ" মানে ভাড়া কাটা।',
    'l2-fail-inTrip':
      '😵 নিয়মটা Trip-এ রাখলে আবার সেই status-এর ওপর if/else, আর state object চলেই না: কেউ Cancelled-এ নিল না। State-এ বর্তমান state object-ই সিদ্ধান্ত নেয় আর ট্রিপকে সামনে এগিয়ে নেয়।',
    'l2-fail-appJumps':
      '😵 Client সোজা Completed-এ লাফ দিল, তাই কোনো state object "এখন চলবে না" বলার সুযোগই পেল না। বাটনকে Trip হয়ে বর্তমান state-এর কাছে যেতে হয়; state বদলায় শুধু state নিজেই।',
    'l2-fail-nobody':
      '😵 Object নিজে নিজে কিছু টের পায় না। Accepted.start() যদি trip.setState(new OnTrip()) না ডাকে, ট্রিপ Accepted-ই থেকে যায়, আর Accepted "শেষ" না করে দেয়।',
    'level2-done':
      'লেভেল শেষ! Trip একবারও status চেক করেনি: প্রতিটা state object নিজের বাটনগুলো কী করবে ঠিক করেছে, আর setState() দিয়ে ট্রিপকে এগিয়ে নিয়েছে।',

    // Level 3: a new state
    'build-q1': 'ঘুড়ি পিকআপে ওয়েটিং চার্জ চায়। প্রথমে: নতুন WaitingForRider আসলে কী?',
    'wrong-q1-tripIf':
      'এটা তো আবার লেভেল ১-এর সমস্যা: Trip-এর method-গুলোতে if (waiting) চেক ছড়িয়ে পড়বে। নতুন status মানে নতুন একটা state object।',
    'wrong-q1-subTrip':
      'ট্রিপটা একই, শুধু অন্য পরিস্থিতিতে আছে। Runtime-এ কোনো object নিজের class বদলাতে পারে না, কিন্তু Trip যে state object ধরে আছে, সেটা বদলাতে পারে।',
    'build-q2':
      'ঠিক: WaitingForRider, BaseState extend করে, তাই যে বাটনের কথা সে বলেনি, সেটা আপনাআপনি না হয়ে যায়। এবার: পুরোনো কোডে কী বদলাবে?',
    'wrong-q2-everyState':
      'প্রতিটা state শুধু নিজের transition জানে। WaitingForRider-এর কথা জানা দরকার শুধু সেই state-এর, যে সেখানে নিয়ে যায় (arrive-এ Accepted)।',
    'wrong-q2-tripToo': 'Trip তো আগে থেকেই প্রতিটা বাটন তার state object-কে delegate করে। কোন কোন state আছে, তা তার জানার দরকার নেই।',
    'build-ready':
      'হয়ে গেছে: WaitingForRider ১টা নতুন class। Accepted: ১ লাইন (transition), Trip: ০ লাইন, অন্য state: ০ লাইন। “রাস্তায় নামাও” চাপুন।',
    'build-done': 'WaitingForRider তৈরি। চালাও চাপুন: করিম পৌঁছাবে, আর ট্রিপ চলে যাবে নতুন state-এ।',
    'idle3-1': 'করিম পৌঁছাতে যাচ্ছে, আর নুসরাতের লাগবে ৭ মিনিট। চালাও চাপুন।',
    'idle3-2': 'করিম পৌঁছে ১০ মিনিট অপেক্ষা করবে। চালাও চাপুন।',
    'idle3-3': 'করিম পৌঁছাবে, এবার নুসরাত তাড়াতাড়ি নামবে। চালাও চাপুন।',
    'l3-done-1': 'ন্যায্য: ওয়েটিং চার্জ {{coins}}! নিয়মটা আছে শুধু WaitingForRider.start()-এ।',
    'l3-done-2': 'ন্যায্য: no-show ফি {{coins}}! WaitingForRider.cancel() জানত যে করিম এসে অপেক্ষা করেছে।',
    'l3-done-3': 'ন্যায্য: {{coins}}! তাড়াতাড়ি পিকআপে বাড়তি কিছু লাগেনি, আর OnTrip আগের মতোই ভাড়া কাটল।',
    'level3-done':
      'গেম শেষ! প্রতিটা status একটা object, যার নিজের নিয়ম আছে; Trip শুধু delegate করে, আর নতুন state মানে একটা নতুন class আর একটা transition।',
  },

  codeComments: {
    stateIface: 'State: অ্যাপের প্রতিটা বাটনের জন্য একটা method',
    context: 'Context: ট্রিপ তার বর্তমান state ধরে রাখে',
    startsRequested: 'প্রতিটা ট্রিপ শুরু হয় Requested দিয়ে',
    onlySwitch: 'state বদলায় শুধু এখানেই',
    riderPays: 'নুসরাত টাকা দেয়',
    delegates: 'প্রতিটা বাটন যায় বর্তমান state-এর কাছে',
    baseState: 'সব বাটনের ডিফল্ট: এখন চলবে না',
    concreteStates: 'ConcreteState: প্রত্যেকে নিজের নিয়ম জানে',
    freeCancel: 'কেউ এখনো রওনা দেয়নি: ফ্রি',
    justPing: 'নুসরাতকে জানায় ড্রাইভার পৌঁছে গেছে',
    lateFee: 'করিম রওনা দিয়েছে: ৳৫০',
    payFare: 'টাকা কাটে শুধু আসল রাইডে',
    allRefused: 'কোনো বাটনই এখন চলবে না',
    noneStays: 'None মানে: এই state-এই থাকো',
    client: 'Client: অ্যাপের বাটন',
    karimAccepts: 'করিম অ্যাকসেপ্ট করে',
    refusedNow: 'ফ্রি, ৳৫০, নাকি চলবেই না: ঠিক করে state',
    paysFare: '৳১৮০ কাটে শুধু ট্রিপ OnTrip হলে',
    withoutIntro: 'প্যাটার্ন নেই: একটা status string, প্রতিটা method-এ চেক',
    statusString: 'শুধুই একটা string',
    checkHere: 'এখানে একটা status চেক…',
    checkAgain: '…আর এখানে তার কপি',
    forgotCheck: 'চেক ভুলে গেছে: রাইড ছাড়াই টাকা কাটে',
    feeBranch: '৳৫০-এর নিয়ম: আরেকটা branch',
    onTripMissing: 'onTrip? কোনো ব্যবস্থাই নেই',
    everyPress: 'প্রতিটা চাপায় আলাদা if/else চলে',
    withoutNext: 'ওয়েটিং চার্জ? প্রতিটা method-এ আরেকটা branch',
    withAdd: 'নতুন state: একটা নতুন class',
    newClass: 'শুধু যে বাটনগুলো বদলায়',
    waitCharge: '৫ মিনিটের বেশি: ৳২০ ওয়েটিং চার্জ',
    noShow: 'করিম এসে অপেক্ষা করেছে: ৳৭০',
    oneLine: 'একমাত্র বদলানো লাইন: transition',
    restSame: 'start() আর cancel(): অপরিবর্তিত',
    tripSame: 'Trip: একটা লাইনও এডিট হয়নি',
    othersSame: 'অন্য state-গুলো: অপরিবর্তিত',
    karimArrives: 'করিম পৌঁছাল: ট্রিপ অপেক্ষায়',
    withOneLine: 'পুরোনো কোডে এডিট: ১ লাইন (একটা transition)',
  },

  compare: {
    without: {
      title: 'একটা status string, প্রতিটা method-এ চেক',
      points: [
        'Trip একটা status string রাখে, আর accept(), start(), finish(), cancel() প্রত্যেকে নিজের if/else দিয়ে সেটা চেক করে।',
        'এক method-এ চেক ভুললেই অবৈধ কাজ ঢুকে পড়ে: যে রাইড হয়নি তার জন্য ৳১৮০ কাটা।',
        'নতুন নিয়ম (৳৫০ ফি) বসাতে হয় ঠিক method-এর ঠিক branch-এ; যে চাপার জন্য কেউ branch লেখেনি, সেটা চুপচাপ হারিয়ে যায়।',
        'নতুন status (রাইডারের অপেক্ষা) মানে আবার সবগুলো method এডিট করা।',
      ],
    },
    with: {
      title: 'Trip তার বর্তমান state object-কে delegate করে',
      points: [
        'প্রতিটা status একটা class (Requested, Accepted, OnTrip…), যে ঠিক করে সেই status-এ কোন বাটন কী করবে।',
        'Trip একটা state object ধরে রাখে আর প্রতিটা চাপা তার কাছে পাঠায়; সে নিজে কখনো status চেক করে না।',
        'কোনো state যা অনুমতি দেয় না, সেটা ডিফল্টভাবেই না হয়ে যায়, তাই অবৈধ চাপায় কারও টাকা কাটে না।',
        'নতুন state মানে একটা নতুন class; বদলায় শুধু তার দিকে যাওয়ার transition (Accepted-এ ১ লাইন)।',
      ],
    },
    benefit:
      'State প্রতিটা status-এর নিয়ম এক জায়গায় রাখে: সেই status-এর object-এ। Context ছোট থাকে, কোনো if বাদ পড়ে অবৈধ কাজ ঢুকে পড়ার বদলে সেটা ডিফল্টভাবেই না হয়ে যায়, আর নতুন state বা নিয়ম যোগ করতে সব method ঘাঁটতে হয় না।',
    whenToUse: [
      'একটা object তার status অনুযায়ী আলাদা আচরণ করে, আর একই status-এর if/else তার অনেক method-এ বারবার আসে (অর্ডার, ট্রিপ, পেমেন্ট, রিভিউয়ে থাকা ডকুমেন্ট)।',
      'কোন status-এ কোন কাজ চলবে আর পরের status কী, তার স্পষ্ট নিয়ম আছে।',
      'সামনে নতুন status যোগ হওয়ার সম্ভাবনা আছে। (মাত্র দুই-তিনটা সহজ state হলে সাধারণ enum আর switch-ই যথেষ্ট হতে পারে।)',
    ],
  },
}
