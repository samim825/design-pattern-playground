import type { DeepPartial } from '@/types/pattern'
import type { ObserverContent } from './content.en'

// Technical terms stay in English (subscribe, unsubscribe, notify, update, observer, subject, class, list…).
// Class and method names (Match, ScoreApp, SmsAlert, TvTicker, PagePoster, recordBall()) are never translated.
// Never glue a Bangla suffix onto a {{placeholder}} ("{{score}}-এ" reads wrong); rephrase instead.
// Anything missing here falls back to content.en.ts automatically.
export const bn: DeepPartial<ObserverContent> = {
  title: 'Observer',
  tagline: 'এক বল, সব স্ক্রিন: ম্যাচ নিজেই সব subscriber-কে খবর দেয়, অথচ তারা কে, সেটা জানার দরকারই পড়ে না।',
  intent:
    'Object-দের মধ্যে এক-থেকে-অনেক সম্পর্ক বানান: একটা object (subject) বদলালে, যারা তাকে subscribe করেছে (observer) তারা সবাই নিজে থেকেই খবর পায়। Subject শুধু update() method-ওয়ালা observer-দের একটা list চেনে, তাই runtime-এ observer যোগ হোক বা চলে যাক, subject-কে বদলাতে হয় না।',

  scenario: {
    title: 'মিরপুরে পাড়া লিগের ফাইনালের লাইভ স্কোর',
    paragraphs: [
      'ঢাকা পাড়া প্রিমিয়ার লিগের ফাইনাল চলছে: উত্তরা শার্কসের বিপক্ষে ১৫৬ রান তাড়া করছে মিরপুর টাইগার্স। মাঠের অফিসিয়াল স্কোরার নুসরাত। ট্যাবলেটে সে প্রতিটা বল যা ট্যাপ করে, সব গিয়ে জমা হয় একটা Match object-এ: রান, উইকেট আর ওভার।',
      'তিনটা স্ক্রিন স্কোর বদলানোর সাথে সাথেই সেটা চায়। মিতু ফোনে ছক্কা স্কোর অ্যাপে খেলা দেখে। রহিম প্রতিটা বলের SMS পায়, প্রতি মেসেজ ৳২। আর মিরপুর ২-এ করিমের চায়ের দোকানের টিভিতে চলে স্কোরের টিকার, কারণ খেলা জমে উঠলে কাস্টমাররা আরেক কাপ চা অর্ডার দেয়। পরে প্যারা ক্রিকেট বিডি পেজও উইকেট আর ছক্কার পোস্ট দিতে চায়।',
      'Match যদি নিজেই প্রতিটা স্ক্রিনকে ডাকে, তাহলে তাকে প্রত্যেককে নাম ধরে চিনতে হয়, নতুন কোনো স্ক্রিন এলেই ফাইনালের মাঝখানে Match বদলাতে হয়, আর কোনো স্ক্রিন বাদ পড়লে সেখানে পুরোনো স্কোর দেখায়। Observer-এ Match শুধু subscriber-দের একটা সাধারণ list রাখে, আর তাদের প্রত্যেকের update(score) ডাকে, তারা যে-ই হোক।',
    ],
    problem:
      'একটা object-এর বদল যখন অনেকের কাছে পৌঁছাতে হয়, তখন কলগুলো hard-code করলে subject প্রতিটা display-এর সাথে বাঁধা পড়ে যায়: একটা বন্ধ করতে (রহিমের SMS) বা নতুন একটা যোগ করতে (নতুন পেজ, নতুন LED স্ক্রিন) subject-টাই বদলে আবার deploy করতে হয়, আর কোনো display বাদ পড়লে সে চুপচাপ পুরোনো ডেটা দেখায়।',
  },

  visual: {
    // Game HUD
    levelsLabel: 'গেমের লেভেল',
    levelLabel: 'লেভেল {{n}}',
    level1Title: 'প্রতিটা স্ক্রিন নিজে ডাকুন',
    level2Title: 'Subscribe আর notify',
    level3Title: 'নতুন subscriber: পেজ',
    level1Goal:
      'এখনো কোনো প্যাটার্ন নেই: Match-এর recordBall() নিজেই ScoreApp, SmsAlert আর TvTicker-কে নাম ধরে ডাকে। Match কাকে ডাকবে বা কীভাবে বদলাবেন ঠিক করুন, তারপর দেখুন প্রতিটা বল স্ক্রিনগুলোতে পৌঁছায় কি না।',
    level2Goal:
      'এখন Match একটা ScoreObserver list রাখে, আর notify() তাদের প্রত্যেকের update(score) ডাকে। কে notify করবে, কখন subscribe আর কীভাবে unsubscribe করবেন বেছে নিন, আর fan-out দেখুন।',
    level3Goal:
      'প্যারা ক্রিকেট বিডি পেজ উইকেট আর ছক্কার পোস্ট দিতে চায়। Match না ছুঁয়ে পেজটাকে নতুন observer হিসেবে যোগ করুন, তারপর ফাইনালের শেষ ওভারগুলো খেলুন।',
    locked: 'বন্ধ',
    earned: 'করিমের দোকানে চা বিক্রি',
    restart: 'গেম আবার শুরু',
    turnOf: 'মুহূর্ত {{n}}/{{total}}',

    // The story
    teamShort: 'মিরপুর',
    teamLong: 'মিরপুর টাইগার্স',
    versus: 'বনাম উত্তরা শার্কস',
    target: 'টার্গেট {{n}}',
    oversShort: 'ওভার',
    clientWho: 'নুসরাত, মাঠের স্কোরার',
    appWho: 'মিতুর ফোন · ছক্কা অ্যাপ',
    smsWho: 'রহিমের ফোন · প্রতি SMS ৳২',
    tvWho: 'করিমের চায়ের দোকান, মিরপুর ২',
    pageWho: 'প্যারা ক্রিকেট বিডি পেজ',
    ledTitle: 'LedTicker',
    ledNote: 'করিমের নতুন LED স্ক্রিন: এতে আছে শুধু flash()',
    smsBill: 'রহিমের খরচ {{amount}}',
    smsUnwanted: 'চায়নি!',
    smsNone: 'কোনো SMS নেই',
    pageNone: 'এখনো কোনো পোস্ট নেই',
    pageSkip: 'বাদ: উইকেটও না, ছক্কাও না',
    postWicket: '☝️ উইকেট! {{score}}',
    postSix: '🏏 ছক্কা! {{score}}',
    postWin: '🏆 ছক্কা! ফাইনাল জিতল মিরপুর টাইগার্স!',
    stale: 'পুরোনো স্কোর!',
    notSubscribed: 'subscribe করা নেই',
    removedCall: 'Match থেকে কল মুছে ফেলা হয়েছে',
    ledBlank: 'ফাঁকা: tv.scroll() এখানে নেই',
    nulledTag: 'sms = null, কিন্তু Match এখনো ওটা ধরে আছে',
    notBuilt: 'এখনো বানানো হয়নি',
    newTag: 'নতুন',
    edited: 'Match বদলানো হলো {{n}} বার',
    hardCalls: 'recordBall()-এর ভেতরে hard-coded কল',
    observersLabel: 'observers list',
    emptyList: 'খালি',
    subjectIfaceNote: 'subscribe · unsubscribe · notify',
    observerIfaceNote: 'update(score): স্ক্রিন সম্পর্কে Match শুধু এটুকুই জানে',
    ball1: 'এক রান',
    ball2: 'দুই রান',
    ball4: 'চার',
    ball6: 'ছক্কা',
    ballW: 'উইকেট',

    // Roles and nodes
    clientRole: 'Client',
    subjectRole: 'ConcreteSubject',
    noPatternRole: 'প্যাটার্ন নেই',
    displayRole: 'Display',
    observerRole: 'ConcreteObserver',
    subjectIfaceRole: 'Subject',
    observerIfaceRole: 'Observer',

    // Reactions
    reactTv1: '😠 “স্কোর তো এখন {{score}}!”',
    reactTv2: '😤 “টিভিতে তো দেখাচ্ছে {{old}}!”',
    reactLed: '😕 “করিম ভাই, আপনার নতুন টিভি তো মরা!”',
    reactCharged: '😤 রহিম: “আবার {{amount}} কাটল! বললাম না বন্ধ করো!”',
    reactEarly: '😤 রহিম: “বললাম শুধু শেষ ৫ ওভার!”',
    reactMissed: '😢 রহিম: “চার হলো, আর আমি কোনো SMS পেলাম না?”',
    reactOk: '☕ “করিম ভাই, আরেক কাপ দেন!”',

    // Situations
    situationLabel: 'পরিস্থিতি',
    'sit1-1': '১৪তম ওভার, মিরপুর ৮৩/২। নুসরাত পরের বলটা লিখতে যাচ্ছে। করিমের দোকান কাস্টমারে ভরা, সবাই টিভির দিকে তাকিয়ে।',
    'sit1-2': 'রহিম আয়োজকদের মেসেজ দিল: “ব্যালেন্স কম, আমার SMS বন্ধ করো!” পরের বল আসছে।',
    'sit1-3': 'করিম এইমাত্র পুরোনো টিভি বদলে নতুন LED স্ক্রিন লাগিয়েছে। ওটার class হলো LedTicker, আর তাতে scroll()-এর বদলে আছে flash()।',
    'sit2-1': '১৫তম ওভারে মিরপুর ৮৮/৩। মিতুর অ্যাপ আর করিমের টিভি subscribe করা। একটা বড় শট আসছে।',
    'sit2-2':
      'রহিম আবার SMS চায়, কিন্তু শুধু ১৬তম ওভার থেকে, মানে শেষ ৫ ওভার। ১৫তম ওভারের আর একটা বল বাকি, তারপর ১৬তম ওভার শুরু।',
    'sit2-3': 'রহিম subscribe করা আছে, কিন্তু আবার ব্যালেন্স কম: “SMS বন্ধ করো!” পরের বল আসছে।',
    'sit3-1': '১৮তম ওভার, মিরপুর ১২৮/৫। প্যারা ক্রিকেট বিডি পেজ এইমাত্র subscribe করবে। একটা বল আসছে।',
    'sit3-2': 'মিরপুর ১৪০/৬। শুধু একটা ছোট্ট সিঙ্গেল আসছে। পেজ কি এটা পোস্ট করবে?',
    'sit3-3': 'শেষ বল! মিরপুর ১৫০/৬, জিততে লাগবে ৬। সব স্ক্রিন অপেক্ষায়।',

    // Questions and choices
    yourChoice: 'আপনার পছন্দ',
    'ask1-1': 'recordBall()-কে কোন কোন স্ক্রিন ডাকতে হবে?',
    'ask1-2': 'রহিমের SMS বন্ধ করবেন কীভাবে?',
    'ask1-3': 'করিমের নতুন LedTicker-এর কী হবে?',
    'ask2-1': 'ছক্কার খবর স্ক্রিনগুলোকে কে দেবে?',
    'ask2-2': 'অ্যাপ match.subscribe(sms) কখন ডাকবে?',
    'ask2-3': 'এবার রহিমের SMS বন্ধ করবেন কীভাবে?',
    optCallAll: 'তিনটাকেই: app.show(), sms.send(), tv.scroll()',
    optSkipTv: 'শুধু ফোনগুলো: app.show() আর sms.send()',
    optEditMatch: 'Match খুলে sms.send() লাইনটা মুছে আবার deploy',
    optLeaveIt: 'Match থাক: রহিম মেসেজগুলো পাত্তা না দিলেই হলো',
    optEditAgain: 'আবার Match বদলান: নতুন LedTicker field, led.flash() ডাকুন',
    optKeepOld: 'tv.scroll()-ই ডাকতে থাকুন: LED নিজেই বুঝে নেবে',
    optNotify: 'Match.notify(): observer list ঘুরে সবার update() ডাকে',
    optScorer: 'নুসরাত নিজেই প্রতিটা স্ক্রিনের update() ডাকবে',
    optAtOver16: '১৫তম ওভারের শেষ বলের পরে, ১৬তম ওভার শুরু হতেই',
    optNow: 'এখনই, ১৫তম ওভারের শেষ বলের আগে',
    optNever: 'কখনো না: SmsAlert নিজেই টের পাবে',
    optUnsub: 'match.unsubscribe(sms)',
    optNull: 'sms = null: রহিমের SmsAlert object ফেলে দিন',

    // Result
    resultOk: '{{cups}} কাপ চা বিক্রি: +{{coins}}',
    resultTv: 'করিমের টিভিতে পুরোনো স্কোর: চা বাদ দিয়ে দোকানে তর্ক!',
    resultLed: 'করিমের নতুন স্ক্রিন ফাঁকা: কাস্টমাররা চলে গেল!',
    resultCharged: 'যে SMS রহিম চায়নি, তার টাকা কাটল!',
    resultMissed: 'রহিম চারটা মিস করল!',

    // Builder (level 3)
    builderTitle: 'প্যারা ক্রিকেট বিডি পেজ যোগ করুন',
    builderStep1: 'ধাপ ১ · PagePoster কী implement করবে?',
    builderStep2: 'ধাপ ২ · Match-এ কী বদলাবে?',
    q1: 'অন্য স্ক্রিনগুলোর মতো পেজটাও প্রতিটা বলের খবর পাবে। নতুন PagePoster class-কে কী implement করতে হবে?',
    q1Observer: 'ScoreObserver: একটাই method, update(score)',
    q1Extend: 'Match-কে extend করে recordBall() override',
    q1Own: 'নিজের post(text) method, আর Match সেটা ডাকবে',
    q2: 'PagePoster লেখা শেষ। পেজটা যাতে স্কোর পায়, তার জন্য Match-এ কী বদলাবেন?',
    q2Nothing: 'কিছুই না: শুধু match.subscribe(page) ডাকুন',
    q2AddCall: 'notify()-এর ভেতরে page.update(s) যোগ করুন',
    q2AddList: 'observers-এর পাশে একটা pages list যোগ করুন',
    editsLine: 'PagePoster: ১টা নতুন class',
    zeroEdits: 'Match: ০ লাইন · বাকি স্ক্রিন: ০ লাইন',
    flyIn: 'পেজটা subscribe করান',

    // Turn
    playButton: 'চালান',
    nextTurn: 'পরের বল',
    finishLevel: 'লেভেল শেষ',
    tryAgain: 'আবার চেষ্টা',

    // Level end
    levelDone: 'লেভেল {{n}} শেষ!',
    nextLevel: 'পরের লেভেল',
    replayLevel: 'এই লেভেল আবার খেলুন',
    playAgain: 'লেভেল ১ থেকে আবার খেলুন',
    l1Teaser:
      'সব স্ক্রিন স্কোর পেয়েছে, কিন্তু Match-কে প্রত্যেককে নাম ধরে ডাকতে হয়েছে। রহিমের SMS বন্ধ করতে Match বদলাতে হলো, নতুন স্ক্রিনের জন্য আবার বদলাতে হলো, তাও ফাইনালের মাঝখানে। এবার প্যারা ক্রিকেট বিডি পেজও স্কোর চায়। আবারও বদলাবেন?',
    l2Summary:
      'Match একবারও কোনো স্ক্রিনের নাম নেয়নি। সে একটা ScoreObserver list রেখেছে, আর notify() যে-ই subscribe করা আছে তার update(score) ডেকেছে। রহিম runtime-এ subscribe() আর unsubscribe() দিয়ে এসেছে-গেছে, Match-এর এক লাইনও বদলায়নি।',
    recapTitle: 'যা শিখলেন',
    recap1:
      'Observer ছাড়া subject প্রতিটা display-কে নাম ধরে ডাকে: একটা ভুলে গেলে সেখানে পুরোনো স্কোর দেখায়, আর কোনো display এলে বা গেলেই subject বদলাতে হয়।',
    recap2:
      'Observer: Subject (Match) একটা observer list রাখে, আর notify() প্রত্যেকের update(score) ডাকে। Observer-রা runtime-এ subscribe আর unsubscribe করে; subject শুধু ScoreObserver interface চেনে।',
    recap3:
      'নতুন observer (PagePoster) মানে update(score)-সহ একটা নতুন class, আর একটা subscribe() কল। Match: ০ লাইন বদল, আর পেজ নিজেই বেছে নেয়, শুধু উইকেট আর ছক্কা পোস্ট করে।',

    whatsHappening: 'কী হচ্ছে',
    note: 'লিগ, দল, খেলোয়াড়, ছক্কা অ্যাপ, পেজ, স্কোর আর দাম সবই এই উদাহরণের জন্য বানানো।',
  },

  steps: {
    // Level 1: no pattern
    tutorial:
      'এখনো কোনো প্যাটার্ন নেই: Match-এর recordBall()-কে প্রতিটা স্ক্রিন নাম ধরে ডাকতে হবে। ঠিক উত্তরটা আগেই বাছা আছে: তিনটাকেই ডাকা। চালান চাপুন, আর দেখুন চারটা কীভাবে প্রতিটা স্ক্রিনে পৌঁছায়।',
    'idle1-1': 'নুসরাত একটা বল লিখতে যাচ্ছে। recordBall()-কে কোন কোন স্ক্রিন ডাকতে হবে?',
    'idle1-2': 'পরের বলের আগেই রহিম তার SMS বন্ধ চায়। কীভাবে?',
    'idle1-3': 'করিমের নতুন LED স্ক্রিনে আছে flash(), scroll() নেই। Match নিয়ে কী করবেন?',
    picked1: 'আপনি বেছেছেন: {{choice}}। চালান চাপুন, আর দেখুন বলটা স্ক্রিনগুলোতে পৌঁছায় কি না।',
    'l1-ball': 'নুসরাত ট্যাবলেটে ট্যাপ করল: {{ball}}। match.recordBall() চলছে।',
    'l1-score': 'Match বলটা স্কোরে যোগ করল: {{score}}। এখন Match নিজেকেই প্রতিটা স্ক্রিনকে জানাতে হবে।',
    'l1-app': 'recordBall() নাম ধরে app.show(s) ডাকল: মিতুর ফোনে এখন {{score}}।',
    'l1-sms': 'recordBall() sms.send(s) ডাকল: রহিম একটা SMS পেল, খরচ ৳২।',
    'l1-sms-unwanted':
      'sms.send(s) লাইনটা এখনো Match-এর ভেতরেই আছে, তাই রহিম আরেকটা SMS পেল আর ৳২ কাটল, অথচ সে বন্ধ করতে বলেছিল।',
    'l1-tv': 'recordBall() tv.scroll(s) ডাকল: করিমের টিভি টিকারে এখন {{score}}।',
    'l1-led': 'Match এখন led.flash(s) ডাকছে: করিমের নতুন LED স্ক্রিনে এখন {{score}}।',
    'l1-skip-tv': 'recordBall() কখনো tv.scroll() ডাকে না। আর কেউও ডাকবে না: করিমের টিভিতে এখনো {{old}}।',
    'l1-led-broken':
      'Match-এ এখনো TvTicker field, আর সে tv.scroll() ডাকছে, কিন্তু করিমের স্ক্রিন এখন LedTicker। নতুন স্ক্রিন কিছুই পায় না, ফাঁকা পড়ে থাকে।',
    'l1-edit-sms':
      'ফাইনালের মাঝখানে Match খুললেন, sms.send() লাইনটা মুছলেন, আবার deploy করলেন। কাজ হলো, কিন্তু একজনের SMS-এর জন্য Match-কেই বদলাতে হলো।',
    'l1-edit-led':
      'আবার Match খুললেন: TvTicker field বদলে LedTicker, আর tv.scroll() বদলে led.flash()। প্রতিটা স্ক্রিনের class আর method-এর নামের ওপর Match নির্ভর করে আছে।',
    'react-tv': 'কাস্টমারদের মধ্যে তর্ক লেগে গেল: টিভি বলছে {{old}}, ফোন বলছে {{score}}। তর্কের মধ্যে কেউ চা অর্ডার দেয় না।',
    'react-led': 'নতুন LED স্ক্রিন ফাঁকাই থাকল। কাস্টমাররা উঠে অন্য দোকানে চলে গেল।',
    'react-charged': 'রহিম ব্যালেন্স দেখল: যে SMS বন্ধ করতে বলেছিল, তাতেই {{bill}} চলে গেছে।',
    'react-early': 'রহিম ফোন দেখল: ১৫তম ওভারের একটা SMS, যে ৳২ খরচ করার ইচ্ছাই তার ছিল না।',
    'react-missed': 'মিরপুর চার মারল, আর রহিম কিছুই পেল না: SmsAlert কখনো list-এ ছিলই না।',
    'l1-ok-1': '{{cups}} কাপ চা: +{{coins}}! প্রতিটা স্ক্রিনে {{score}}, কারণ recordBall() তিনটাকেই নাম ধরে ডেকেছে।',
    'l1-ok-2': '{{cups}} কাপ চা: +{{coins}}! রহিমের SMS বন্ধ হলো, কিন্তু শুধু ফাইনালের মাঝখানে Match বদলে আবার deploy করেছেন বলে।',
    'l1-ok-3':
      '{{cups}} কাপ চা: +{{coins}}! LED স্ক্রিন চলছে। কিন্তু এক ম্যাচেই এটা Match-এর দ্বিতীয় বদল, শুধু স্কোর কে পাবে সেটা বদলাতে।',
    'l1-fail-skipTv':
      '😵 Match শুধু তাদেরই জানায়, যাদের সে নাম ধরে ডাকে। tv.scroll() বাদ দিলে করিমের টিভি পুরোনো স্কোরেই আটকে থাকে। Hard-coded কলে প্রতিটা বলে প্রতিটা display মনে রাখতে হয়।',
    'l1-fail-leaveIt':
      '😵 sms.send() কলটা থাকে Match-এর ভেতরে, তাই বন্ধ করার একটাই উপায়: Match বদলানো। পাত্তা না দিলে লাভ নেই: রহিমের প্রতি বলে ৳২ কাটতেই থাকে।',
    'l1-fail-keepOld':
      '😵 Match একটা TvTicker field-এর tv.scroll() ডাকে। করিমের স্ক্রিন flash()-ওয়ালা LedTicker, তাই কিছুই সেখানে পৌঁছায় না। কোনো display-এর class বদলালেই Match বদলাতে হয়।',
    'level1-done':
      'লেভেল শেষ! স্কোর সব স্ক্রিনে পৌঁছেছে, কিন্তু Match-কে প্রত্যেককে নাম ধরে চিনতে হয়েছে, আর কোনো স্ক্রিন এলে, গেলে বা বদলালেই নিজেকে বদলাতে হয়েছে।',

    // Level 2: Observer
    'idle2-1': 'একটা বড় শট আসছে। subscribe করা স্ক্রিনগুলোকে কে জানাবে?',
    'idle2-2': 'রহিম শুধু ১৬তম ওভার থেকে SMS চায়। অ্যাপ তার SmsAlert কখন subscribe করাবে?',
    'idle2-3': 'রহিম SMS বন্ধ চায়। কীভাবে?',
    picked2: 'আপনি বেছেছেন: {{choice}}। চালান চাপুন, আর fan-out দেখুন।',
    ball: 'নুসরাত ট্যাপ করল: {{ball}}। অ্যাপ match.recordBall() ডাকল।',
    score: 'Match নিজের state আপডেট করল: {{score}}। স্কোর থাকে শুধু এক জায়গাতেই।',
    notify:
      'Match notify() ডাকল: সে তার observers list ঘুরে প্রত্যেকের update(score) ডাকে। ওরা কোন কোন স্ক্রিন, সেটা সে জানেই না।',
    'update-app': 'ScoreApp.update(score): মিতুর ফোনে এখন {{score}}।',
    'update-sms': 'SmsAlert.update(score): রহিম পেল “{{sms}}”, খরচ ৳২।',
    'update-sms-unwanted': 'SmsAlert.update(score): রহিম পেল “{{sms}}”, খরচ ৳২, কিন্তু এটা সে চায়নি।',
    'update-tv': 'TvTicker.update(score): করিমের টিকারে ভেসে উঠল {{score}}।',
    'no-notify': 'Match স্কোর আপডেট করল, এখন {{score}}, কিন্তু notify() কখনো ডাকল না। স্ক্রিনগুলোকে জানানো এখন নুসরাতের দায়িত্ব।',
    'scorer-app': 'স্কোরিং থামিয়ে নুসরাত নিজেই app.update() ডাকল। মিতুর ফোনে এখন {{score}}।',
    'scorer-forgot-tv': 'উল্লাসের মধ্যে নুসরাত টিভির কথা ভুলে গেল। করিমের টিকারে এখনো {{old}}।',
    subscribe: '১৬তম ওভার শুরু: অ্যাপ match.subscribe(sms) ডাকল। SmsAlert Match-এর list-এ ঢুকল; Match নিজে একটুও বদলায়নি।',
    'subscribe-early': 'অ্যাপ এখনই match.subscribe(sms) ডাকল, অথচ ১৫তম ওভারের এখনো একটা বল বাকি।',
    unsubscribe: 'অ্যাপ match.unsubscribe(sms) ডাকল: SmsAlert list থেকে বেরিয়ে গেল। পরের notify() আর তার কাছে পৌঁছাবে না।',
    'null-sms': 'রহিমের কোড sms = null করে দিল। কিন্তু Match-এর observers list এখনো সেই একই SmsAlert-এর নিজস্ব reference ধরে আছে।',
    'l2-ok-1': '{{cups}} কাপ চা: +{{coins}}! একটা notify(), আর subscribe করা প্রতিটা স্ক্রিনে {{score}}। নুসরাত শুধু বলটা লিখেছে।',
    'l2-ok-2': '{{cups}} কাপ চা: +{{coins}}! ১৬তম ওভার শুরু হতেই রহিম runtime-এ যোগ দিল, আর শুধু যে বলটা চেয়েছিল তারই টাকা দিল।',
    'l2-ok-3': '{{cups}} কাপ চা: +{{coins}}! একটা unsubscribe() কল, আর রহিম আর কোনো SMS পেল না। Match-এর এক লাইনও বদলায়নি।',
    'l2-fail-scorer':
      '😵 Notify করবে subject, client না। নুসরাতকে যখন প্রতিটা স্ক্রিন ডাকতে হয়, কোনো না কোনোটা বাদ পড়েই। Match.notify() প্রতিবার প্রত্যেক subscriber-এর update() ডাকে।',
    'l2-fail-now':
      '😵 রহিম আগেভাগে subscribe করে ফেলেছে, তাই ১৫তম ওভারের টাকাও দিল। Subscribe করার মুহূর্ত থেকেই observer প্রতিটা notify() পায়: যখন থেকে দরকার, তখনই subscribe করুন।',
    'l2-fail-never':
      '😵 Match শুধু তার list-এ থাকা observer-দেরই notify করে। SmsAlert কখনো subscribe করেনি, তাই চারের খবরও পায়নি। কেউ নিজে থেকে টের পায় না।',
    'l2-fail-nullSms':
      '😵 নিজের variable ফেলে দিলেই subject-এর list থেকে observer বাদ যায় না: Match তখনো SmsAlert ধরে ছিল। সবসময় unsubscribe() করুন, নইলে subject তাকে ডাকতেই থাকবে।',
    'level2-done':
      'লেভেল শেষ! Match একবারও কোনো স্ক্রিনের নাম নেয়নি: সে observer list-কে notify করেছে, আর স্ক্রিনগুলো subscribe() আর unsubscribe() দিয়ে এসেছে-গেছে।',

    // Level 3: a new observer
    'build-q1': 'প্যারা ক্রিকেট বিডি পেজ ম্যাচ নিয়ে পোস্ট দিতে চায়। প্রথমে: নতুন PagePoster class-কে কী implement করতে হবে?',
    'wrong-q1-extend':
      'PagePoster তো কোনো ধরনের Match না; সে শুধু স্কোরের খবর শুনতে চায়। Match-এর subclass বানালে সেটা হবে আরেকটা স্কোরবোর্ড, শ্রোতা না।',
    'wrong-q1-own':
      'তাহলে Match-কে post() চিনতে হবে: আবার সেই লেভেল ১-এর সমস্যা। Match শুধু update(score) ডাকে, তাই প্রতিটা observer-এর ওই একটা method-ই থাকে।',
    'build-q2':
      'ঠিক: PagePoster ScoreObserver implement করে, আর তার update(score) শুধু উইকেট আর ছক্কা পোস্ট করে। এবার: Match-এ কী বদলাবে?',
    'wrong-q2-addCall': 'notify() তো আগেই list-এর সবার update() ডাকে। Match-এর ভেতরে পেজের নাম লিখলে Match আবার ওটার সাথে বাঁধা পড়বে।',
    'wrong-q2-addList': 'PagePoster-ও একটা ScoreObserver, তাই একই observers list-এ ওটা থাকতে পারে। List একটাই, observer যে ধরনেরই হোক।',
    'build-ready':
      'হয়ে গেছে: PagePoster ১টা নতুন class। Match: ০ লাইন, ScoreApp, SmsAlert আর TvTicker: ০ লাইন। “পেজটা subscribe করান” চাপুন।',
    'build-done': 'পেজ বানানো শেষ। চালান চাপুন: সে subscribe করবে, তারপর অন্য সব স্ক্রিনের মতোই পরের বলের খবর পাবে।',
    'idle3-1': 'পেজটা subscribe করতে যাচ্ছে, তারপর একটা বল আসছে। চালান চাপুন।',
    'idle3-2': 'শুধু একটা সিঙ্গেল আসছে। চালান চাপুন, আর দেখুন পেজ এটা নিয়ে কী করে।',
    'idle3-3': 'শেষ বল, জিততে ৬ লাগবে। চালান চাপুন।',
    'w-subscribe': 'অ্যাপ match.subscribe(page) ডাকল: PagePoster list-এ ঢুকল। PagePoster-এর বাইরে নতুন লাইন শুধু এটাই।',
    'page-post': 'PagePoster.update(score): {{lastName}}! তার নিজের নিয়মে এটা পোস্ট হবে: “{{post}}”।',
    'page-skip': 'PagePoster.update(score): বল হলো {{lastName}}, তাই পেজ এটা বাদ দিল। বাছাইয়ের নিয়মটা observer-এর ভেতরে; Match শুধু notify করে।',
    'l3-done-1': '{{cups}} কাপ চা: +{{coins}}! পেজ উইকেটের পোস্ট দিল। এর জন্য Match-এর এক লাইনও বদলাতে হয়নি।',
    'l3-done-2': '{{cups}} কাপ চা: +{{coins}}! সিঙ্গেলের খবর সব স্ক্রিন পেল; পেজ নিজেই ঠিক করল এটা পোস্ট করবে না।',
    'l3-done-3': '{{cups}} কাপ চা: +{{coins}}! ছক্কা! ফাইনাল জিতল মিরপুর টাইগার্স, আর subscribe করা প্রতিটা স্ক্রিন সাথে সাথেই জানল।',
    'level3-done':
      'গেম শেষ! Match একটা observer list-কে notify করে; স্ক্রিনগুলো runtime-এ subscribe আর unsubscribe করে, আর নতুন স্ক্রিন মানে শুধু একটা নতুন class।',
  },

  codeComments: {
    score: 'প্রতিটা স্ক্রিন যে ডেটা পায়',
    observer: 'Observer: স্ক্রিন সম্পর্কে Match শুধু এটুকুই জানে',
    subject: 'Subject: observer-রা যোগ দেয়, চলে যায়, খবর পায়',
    concreteSubject: 'ConcreteSubject: স্কোর থাকে ম্যাচের কাছে',
    list: 'শুধু একটা list: কোনো স্ক্রিনের নাম নেই',
    stateChanges: 'state বদলায় এক জায়গাতেই…',
    thenTell: '…তারপর যারা subscribe করেছে সবাইকে জানানো হয়',
    fanOut: 'প্রতি subscriber-এ একটা কল: এটাই fan-out',
    concreteObservers: 'ConcreteObserver: প্রতিটা স্ক্রিন নিজের মতো সাড়া দেয়',
    twoTaka: 'প্রতি SMS-এ রহিমের ৳২ কাটে',
    client: 'Client: স্ক্রিনগুলো জুড়ে দিন, তারপর স্কোরিং',
    startSubs: 'মিতুর অ্যাপ আর করিমের টিভি subscribe করে',
    scorerTaps: 'নুসরাত বলটা লেখে',
    rahimJoins: 'রহিম runtime-এ যোগ দেয়',
    rahimLeaves: 'আর চলে যায়: Match কখনো বদলায় না',
    withoutIntro: 'প্যাটার্ন নেই: Match প্রতিটা স্ক্রিনকে নাম ধরে ডাকে',
    knowsEvery: 'প্রতিটা স্ক্রিনের class Match চেনে',
    hardCoded: 'hard-coded, প্রতি স্ক্রিনে একটা কল',
    rahimPays: 'রহিমের SMS বন্ধ করতে এই লাইন বদলাতে হবে',
    forgetOne: 'একটা কল ভুলে গেলে সেই স্ক্রিনে পুরোনো স্কোর',
    withoutNext: 'নতুন পেজ বা নতুন LED স্ক্রিন? আবার Match বদলান',
    withAdd: 'নতুন observer: শুধু একটা নতুন class',
    newClass: 'তার দরকার শুধু update(score)',
    ownFilter: 'তার নিজের নিয়ম: শুধু উইকেট আর ছক্কা',
    matchSame: 'Match: এক লাইনও বদলায়নি',
    othersSame: 'বাকি স্ক্রিন: যেমন ছিল তেমন',
    oneLine: 'নতুন লাইন শুধু এটাই: subscribe করানো',
    wicketBall: 'উইকেট: পেজ এটা পোস্ট করবে',
    withZero: 'পুরোনো কোডে বদল: ০ লাইন',
  },

  compare: {
    without: {
      title: 'Match প্রতিটা স্ক্রিনকে নাম ধরে ডাকে',
      points: [
        'প্রতিটা স্ক্রিন class-এর (ScoreApp, SmsAlert, TvTicker) জন্য Match-এ একটা করে field, আর সে প্রত্যেকের নিজস্ব method ডাকে।',
        'একটা কল ভুলে গেলে সেই স্ক্রিন চুপচাপ পুরোনো স্কোর দেখায়।',
        'একজনের SMS বন্ধ করতে খেলার মাঝখানে Match বদলে আবার deploy করতে হয়।',
        'নতুন স্ক্রিন এলে, বা কোনোটা বদলালে (flash()-ওয়ালা LED), আবার Match বদলাতে হয়।',
      ],
    },
    with: {
      title: 'যে subscribe করেছে, Match তাকেই notify করে',
      points: [
        'Match একটা ScoreObserver list রাখে, আর শুধু তাদের update(score) method চেনে।',
        'একটা notify() প্রতি বলে নতুন স্কোর সব subscriber-এর কাছে ছড়িয়ে দেয়।',
        'স্ক্রিনগুলো runtime-এ subscribe() আর unsubscribe() দিয়ে আসে-যায়; Match বদলায় না।',
        'নতুন স্ক্রিন মানে update(score)-সহ একটা নতুন class; সে নিজেই বেছে নিতে পারে কী দেখাবে (শুধু উইকেট আর ছক্কা)।',
      ],
    },
    benefit:
      'Observer যে জিনিসটা বদলায় তাকে, আর যারা সেই বদলে সাড়া দেয় তাদের, আলাদা করে দেয়: subject শুধু একটা interface চেনে, তাই তাকে না ছুঁয়েই runtime-এ observer যোগ, বাদ বা বদল করা যায়, আর খবর পৌঁছে দিতে কেউ ভুলেও যেতে পারে না।',
    whenToUse: [
      'একটা object-এর বদল আরও কয়েকজনের কাছে পৌঁছাতে হবে, আর তারা কারা সেটা প্রোগ্রাম চলার সময়ই বদলাতে পারে (subscription, অ্যালার্ট, লাইভ ড্যাশবোর্ড)।',
      'আপনি চান subject যেন তার বদলে সাড়া দেওয়া concrete class-গুলোকে না চেনে, যেমন একটা model আর তার view, বা UI-এর event।',
      'প্রতিটা listener নিজেই ঠিক করবে খবর নিয়ে কী করবে। (সাবধান: যা আর দরকার নেই সেটা unsubscribe করুন, নইলে subject তাকে ধরে রাখে আর ডাকতেই থাকে।)',
    ],
  },
}
