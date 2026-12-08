import type { DeepPartial } from '@/types/pattern'
import type { TemplateMethodContent } from './content.en'

// Technical terms stay in English (template method, skeleton, step, override, hook, abstract, final, class, method…).
// Class and method names (HotDrink, Cha, Coffee, LemonCha, prepare(), brew(), addExtras(), wantsExtras()…) are never translated.
// Never glue a Bangla suffix onto a {{placeholder}} ("{{drink}}-টা" reads wrong); rephrase instead.
// Anything missing here falls back to content.en.ts automatically.
export const bn: DeepPartial<TemplateMethodContent> = {
  title: 'Template Method',
  tagline: 'রেসিপি একবারই লিখুন: HotDrink.prepare() ধাপগুলোর ক্রম ঠিক করে দেয়, আর প্রতিটা পানীয় শুধু যে ধাপগুলো আলাদা সেগুলো লেখে।',
  intent:
    'একটা algorithm-এর কাঠামো (skeleton) base class-এর একটা method-এ লিখে রাখুন, আর subclass-গুলোকে ক্রম না বদলে শুধু কিছু step নতুন করে লিখতে দিন। যে step সবার এক, সেটা লেখা হয় একবার; যেটা বদলায় সেটা abstract (বা default সহ hook), আর কোনো subclass কাঠামোর ক্রম উল্টাতে পারে না।',

  scenario: {
    title: 'ধানমন্ডি লেকের পাড়ে করিম মামার চায়ের দোকান',
    paragraphs: [
      'প্রতি সন্ধ্যায় ধানমন্ডি লেকের পাড়ে করিম মামার চায়ের দোকানে ভিড় লেগে থাকে। দুধ চা ৳১৫, রং চা ৳১০, আর এই শীতে মামা একটা ছোট কফি কর্নারও খুলেছে: দুধ দেওয়া কফি ৳৪০। দোকানের ছেলে রানা অর্ডার নেয়: রহিম চায় কফি, মিতু চায় রং চা, নুসরাতও চায় কফি।',
      'চা আর কফি বানানো প্রায় একই রকম: পানি ফোটাও, ভেজাও (brew), কাপে ঢালো, শেষে যা যা দেওয়ার দাও। আসলে আলাদা শুধু দুটো ধাপ: কী ভেজানো হবে (চা-পাতা না কফি) আর শেষে কী পড়বে (দুধ-চিনি, পরে হয়তো লেবুর রস)। পানি ফোটানো আর কাপে ঢালা সব পানীয়ের জন্য একই।',
      'প্রতিটা পানীয়ের যদি নিজের আলাদা পুরো রেসিপি থাকে, তাহলে ওই কমন ধাপগুলো প্রতিটায় কপি হয়। ফুড ইন্সপেক্টর যখন বলে পানি ১০০°C-তে ফোটাতে হবে, তখন ফিক্সটা প্রতিটা কপিতে করতে হয়, আর কপিগুলো আস্তে আস্তে একটা আরেকটা থেকে সরে যায়। Template Method প্যাটার্ন ধাপগুলোর ক্রম একবারই লেখে, HotDrink.prepare()-এ, আর প্রতিটা পানীয় শুধু যে ধাপগুলো আলাদা সেগুলো পূরণ করে।',
    ],
    problem:
      'কয়েকটা কাজ যখন একই ধাপ একই ক্রমে চালায় আর শুধু কয়েকটা ধাপে আলাদা হয়, তখন প্রতিটা variant-এর জন্য পুরো কপি রাখলে কমন ধাপগুলো ডুপ্লিকেট হয়: একটা ফিক্স প্রতিটা কপিতে করতে হয়, কোনো কপিতে ধাপের ক্রম ভুল হলে কেউ টেরও পায় না, আর প্রতিটা নতুন variant মানে আরেকটা পুরো কপি।',
  },

  visual: {
    // Game HUD
    levelsLabel: 'গেমের লেভেল',
    levelLabel: 'লেভেল {{n}}',
    level1Title: 'প্রতিটা পানীয়ের পুরো রেসিপি',
    level2Title: 'একটাই skeleton: prepare()',
    level3Title: 'নতুন পানীয়: লেবু চা',
    level1Goal:
      'এখনো কোনো প্যাটার্ন নেই: makeCha() আর makeCoffee() দুটোতেই চারটা ধাপ পুরোটা লেখা। প্রতি টার্নে একটা পরিবর্তন আসে; হাতে হাতে কীভাবে করবেন ঠিক করুন, তারপর দেখুন রানার অর্ডার কীভাবে বানানো হয়।',
    level2Goal:
      'এখন HotDrink.prepare() ধাপগুলো একটা নির্দিষ্ট ক্রমে চালায়, আর Cha আর Coffee শুধু brew() আর addExtras() পূরণ করে। প্যাটার্নের লেভেলের সিদ্ধান্তটা নিন, তারপর দেখুন skeleton কীভাবে পানীয়ের কাছে call পাঠায়।',
    level3Goal:
      'করিম মামা লেবু চা চালু করছে (৳১৫): হালকা করে ভেজানো চা, তারপর লেবু আর চিনি, দুধ নেই। দুটো প্রশ্নের উত্তর দিয়ে LemonCha বানান, তারপর তিনজন কাস্টমারকে সার্ভ করুন।',
    locked: 'লক করা',
    earned: 'ভালো কাপের বিক্রি',
    restart: 'গেম আবার শুরু',
    turnOf: 'অর্ডার {{n}}/{{total}}',

    // The story
    counterTitle: 'কাউন্টারে রানা',
    counterWho: 'অর্ডার নেয় আর রেসিপিটা call করে। নিজে কখনো পানি ফোটায় না, চা-ও ভেজায় না।',
    orderLine: '{{who}}: {{drink}} · {{price}}',
    whoRahim: 'রহিম',
    whoNusrat: 'নুসরাত',
    whoMitu: 'মিতু',
    whoTania: 'তানিয়া',
    drinkCha: 'দুধ চা',
    drinkRong: 'রং চা',
    drinkCoffee: 'কফি',
    drinkLemon: 'লেবু চা',
    recipesTitle: 'makeCha() · makeCoffee()',
    rowBoil: 'পানি ফোটানো, {{temp}}',
    rowSteep: 'চা-পাতা ভেজানো',
    rowStir: 'কফি গুলে দেওয়া',
    rowPour: 'কাপে ঢালা',
    rowExtras: 'দুধ + চিনি',
    rowExtrasIf: 'রং না হলে: দুধ + চিনি',
    editedTag: 'এডিট',
    copiesChip: 'একই ৪টা ধাপ, ২টা কপিতে লেখা',
    inUseTag: 'চলছে',
    templateTag: 'template method',
    finalTag: 'final',
    sharedTag: 'কমন, একবার লেখা',
    subclassTag: '→ পানীয় নিজে লেখে',
    hookNote: 'শুধু যদি wantsExtras()',
    filterChip: '+ ফিল্টার',
    filterHereChip: '+ ফিল্টার (শুধু এখানে!)',
    notWritten: '✗ লেখা হয়নি',
    chaBrew: '🍃 চা-পাতা, ৪ মিনিট',
    coffeeBrew: '☕ কফি পাউডার',
    lemonBrew: '🍃 চা-পাতা, ২ মিনিট',
    milkSugar: '🥛 দুধ + 🍬 চিনি',
    lemonSugar: '🍋 লেবু + 🍬 চিনি',
    chaHook: 'রং চা হলে false',
    ownPrepareChip: '✗ নিজের prepare()',
    currentTag: 'এই অর্ডার',
    newTag: 'নতুন',
    notBuilt: 'এখনো বানানো হয়নি',
    classesLabel: 'পানীয়গুলো (ConcreteClass)',
    kettleTemp: '🫖 {{temp}}°C',
    kettleIdle: '🫖 ঠান্ডা',
    waterFiltered: '🚰 ফিল্টার করা',
    waterTap: '🚱 কলের পানি',
    cupLabel: 'কাপে আছে',
    cupEmpty: 'খালি',
    cupWater: 'শুধু গরম পানি',
    cupWaterMilk: 'দুধ মেশানো গরম পানি',
    cupRongCha: 'রং চা',
    cupDudhCha: 'দুধ চা',
    cupBlackCoffee: 'ব্ল্যাক কফি',
    cupMilkCoffee: 'দুধ কফি',
    cupLemon: 'লেবু চা',
    extraMilk: '🥛 দুধ',
    extraSugar: '🍬 চিনি',
    extraLemon: '🍋 লেবু',
    noBrewBubble: '✗ Coffee-তে brew() নেই',
    brewTeaBubble: '🍃 চা-পাতা, ৪ মিনিট',
    brewCoffeeBubble: '☕ কফি পাউডার, গুলে দেওয়া',
    brewLemonBubble: '🍃 হালকা করে, ২ মিনিট',
    extrasBubble: '🥛 দুধ + 🍬 চিনি',
    extrasLemonBubble: '🍋 লেবু + 🍬 চিনি',
    hookTrue: 'wantsExtras() → true',
    hookFalse: 'wantsExtras() → false',
    happyCoffee: '😋 “কড়া আর গরম। একদম পারফেক্ট, মামা!”',
    happyRong: '😋 “রং চা, ঠিক যেমনটা চাই।”',
    happyLemon: '😋 “তাজা লেবু চা, কী গরম!”',
    reactLukewarm: '😖 নুসরাত: “কুসুম গরম কফি? ইন্সপেক্টর তো এখানেই দাঁড়িয়ে!”',
    reactPlain: '😕 রহিম: “এ তো দুধ মেশানো গরম পানি। কফি কোথায়?”',
    reactSweet: '😤 মিতু: “বললাম রং চা! দুধও না, চিনিও না!”',
    reactTap: '🤢 নুসরাত: “এই কফিতে কলের পানির গন্ধ!”',

    // Roles and nodes
    clientRole: 'Client',
    noPatternRole: 'প্যাটার্ন ছাড়া',
    abstractRole: 'AbstractClass',
    concreteRole: 'ConcreteClass',

    // Situations
    situationLabel: 'অর্ডার',
    'sit1-1':
      'ফুড ইন্সপেক্টরের নতুন নিয়ম: পানি ফোটাতে হবে ১০০°C-তে, ৮০°C-তে না। দুটো রেসিপিই নিজের নিজের পানি ফোটায়। এরপর নুসরাত একটা কফি অর্ডার করে।',
    'sit1-2':
      'করিম মামার ভাগ্নে সুমন মুখস্থ থেকে makeCoffee() আবার টাইপ করছে: এটা আলাদা একটা কপি, তাই এর ধাপের ক্রমও তার নিজের। রহিম একটা কফি অর্ডার করে।',
    'sit1-3': 'মিতু রং চা চায়: দুধ নেই, চিনি নেই। কিন্তু makeCha() সবসময় দুধ আর চিনি দেয়।',
    'sit2-1': 'দোকানে এখন HotDrink.prepare() আছে, আর Cha লেখা হয়ে গেছে। এবার Coffee: নতুন class থেকে প্রথম কফিটা অর্ডার করে রহিম।',
    'sit2-2': 'করিম মামা একটা পানির ফিল্টার কিনেছে: আজ থেকে সব পানীয়তে ফিল্টার করা পানি লাগবে। নুসরাত একটা কফি অর্ডার করে।',
    'sit2-3': 'মিতু আবার এসেছে তার রং চায়ের জন্য: দুধ নেই, চিনি নেই। ঠিক এই কাজের জন্যই Cha-তে একটা hook আছে।',
    'sit3-1': 'লেবু চায়ের কর্নার খুলে গেছে। একদম প্রথম লেবু চা অর্ডার করে তানিয়া।',
    'sit3-2': 'ইন্সপেক্টর আবার দেখছে: লেবু চায়ের পানি কি ফিল্টার করা আর ১০০°C-তে ফোটানো? রহিম একটা লেবু চা চায়।',
    'sit3-3': 'রং চায়ের নিয়মিত কাস্টমার মিতু আজ একটু বদলে লেবু চা খেয়ে দেখছে।',

    // Questions and choices
    yourChoice: 'আপনার চয়েস',
    'ask1-1': '১০০°C-এর ফিক্সটা কোথায় করবেন?',
    'ask1-2': 'সুমনের makeCoffee() কোন ক্রমে চলবে?',
    'ask1-3': 'makeCha() রং চা বানাবে কীভাবে?',
    'ask2-1': 'Coffee-কে কোন কোন method লিখতে হবে?',
    'ask2-2': 'ফিল্টার কোথায় বসবে?',
    'ask2-3': 'মিতুর কাপে দুধ-চিনি বাদ যাবে কীভাবে?',
    optFixBoth: 'দুটো কপিতেই: makeCha() আর makeCoffee()',
    optFixCha: 'শুধু makeCha()-তে: কেতলির কোড তো ওখানেই',
    optOrderRight: 'ফোটানো → কফি গোলা → ঢালা → দুধ + চিনি',
    optOrderPourFirst: 'ফোটানো → ঢালা → কফি গোলা → দুধ + চিনি',
    optRongIf: 'makeCha()-তে দুধ-চিনির আগে if (!rong) বসানো',
    optRongNothing: 'কিছুই না: makeCha() যেমন আছে ঠিক আছে',
    optBrewExtras: 'brew() আর addExtras(): শুধু যে ধাপগুলো আলাদা',
    optExtrasOnly: 'শুধু addExtras(): বাকিটা HotDrink করবে',
    optFilterBase: 'একবারই, HotDrink.boilWater()-এ',
    optFilterCha: 'Cha.brew()-এ: চা তো ওখানেই বানানো হয়',
    optHookFalse: 'hook: রং চায়ের জন্য Cha.wantsExtras() false দেয়',
    optOwnPrepare: 'Cha নিজের prepare() override করে, addExtras() বাদ দিয়ে',

    // Result
    resultOk: 'সার্ভ হয়েছে: {{coins}}! খুশি কাস্টমার: {{who}}।',
    resultLukewarm: 'কুসুম গরম কফি: ১০০°C-এর ফিক্স পেয়েছে শুধু একটা কপি!',
    resultPlain: 'দুধ মেশানো গরম পানি: কফি কখনো কাপে ভেজানোই হয়নি!',
    resultSweet: 'রং চায়ে দুধ-চিনি: মিতু কাপ ফেরত দিল!',
    resultTap: 'কলের পানির কফি: ফিল্টার পৌঁছেছে শুধু Cha পর্যন্ত!',

    // Builder (level 3)
    builderTitle: 'LemonCha বানান',
    builderStep1: 'ধাপ ১ · LemonCha আসলে কী?',
    builderStep2: 'ধাপ ২ · LemonCha কী কী লিখবে?',
    q1: 'লেবু চা-ও অন্য সব পানীয়ের মতো ফোটানো, ভেজানো, ঢালা আর শেষ করা হয়। LemonCha কাকে extend করবে?',
    q1Base: 'HotDrink-কে: এটাও আরেকটা গরম পানীয়',
    q1Copy: 'কাউকে না: makeCha() কপি করে makeLemonCha() বানানো',
    q1EditPrepare: 'HotDrink.prepare() এডিট করা: if (lemon) … বসানো',
    q2: 'LemonCha, HotDrink-কে extend করে। এটা কোন কোন method লিখবে?',
    q2BrewExtras: 'শুধু brew() আর addExtras()',
    q2AllFour: 'চারটা ধাপই, সাথে নিজের prepare()',
    q2ExtrasOnly: 'শুধু addExtras(): লেবু চিপে দিলেই হলো',
    editsLine: 'LemonCha: ১টা নতুন class, ২টা method',
    oldCodeLine: 'পুরনো কোড এডিট: ০ লাইন (HotDrink, Cha, Coffee)',
    serveIt: 'লেবু চায়ের কর্নার খুলুন',

    // Turn
    playButton: 'চালান',
    nextTurn: 'পরের অর্ডার',
    finishLevel: 'লেভেল শেষ',
    tryAgain: 'আবার চেষ্টা',

    // Level end
    levelDone: 'লেভেল {{n}} শেষ!',
    nextLevel: 'পরের লেভেল',
    replayLevel: 'এই লেভেল আবার খেলুন',
    playAgain: 'লেভেল ১ থেকে আবার খেলুন',
    l1Teaser:
      'সব কাপ ঠিকঠাক হয়েছে, কিন্তু শুধু এই কারণে যে আপনি প্রতিটা ফিক্স ঠিক কপিতে করেছেন আর প্রতিটা কপির ক্রম ঠিক রেখেছেন। এবার করিম মামা লেবু চা চায়। চারটা ধাপের আরেকটা পুরো কপি?',
    l2Summary:
      'ধাপগুলোর ক্রম ছিল এক জায়গায়, HotDrink.prepare()-এ। ফিল্টারের নিয়ম একবার লেখা হয়েছে আর সব পানীয়তে পৌঁছেছে, Coffee লিখেছে শুধু আলাদা দুটো ধাপ, আর wantsExtras() hook দিয়ে রং চা ক্রম না ছুঁয়েই একটা ধাপ বাদ দিতে পেরেছে।',
    recapTitle: 'যা শিখলেন',
    recap1:
      'প্যাটার্ন ছাড়া প্রতিটা পানীয়ের নিজের পুরো রেসিপি থাকে: কমন ধাপগুলো কপি হয়, একটা ফিক্স প্রতিটা কপিতে করতে হয়, আর কোনো কপি চুপচাপ ভুল ক্রমে ধাপ চালাতে পারে।',
    recap2:
      'Template Method: AbstractClass (HotDrink) skeleton-টা রাখে, prepare(), যেটা ধাপগুলো নির্দিষ্ট ক্রমে call করে। কমন ধাপ লেখা হয় একবার; প্রতিটা ConcreteClass শুধু abstract ধাপগুলো পূরণ করে, আর একটা hook (wantsExtras()) দিয়ে চাইলে একটা ধাপ বন্ধ করতে পারে।',
    recap3:
      'নতুন পানীয় (LemonCha) মানে দুটো method সহ একটা নতুন class। HotDrink, Cha আর Coffee: ০ লাইন এডিট, আর ফিল্টার করা ১০০°C-এর পানি পাওয়া গেছে ফ্রিতে।',

    whatsHappening: 'কী হচ্ছে',
    note: 'করিম মামার দোকান, কাস্টমার আর দামগুলো এই উদাহরণের জন্য বানানো।',
  },

  steps: {
    // Level 1: no pattern
    tutorial:
      'এখনো কোনো প্যাটার্ন নেই: প্রতিটা পানীয়ের নিজের পুরো রেসিপি। সঠিক উত্তরটা আগে থেকেই বাছা আছে: ১০০°C-এর ফিক্স যাবে দুটো কপিতেই। চালান চাপুন আর দেখুন নুসরাতের কফি কীভাবে বানানো হয়।',
    'idle1-1': '১০০°C-এর নিয়মটা পানি ফোটানো নিয়ে, আর দুটো রেসিপিই নিজের পানি নিজে ফোটায়। ফিক্সটা কোথায় করবেন?',
    'idle1-2': 'makeCoffee() হাতে আবার টাইপ করা হচ্ছে। এর ধাপগুলোর ক্রম বেছে নিন।',
    'idle1-3': 'makeCha() সবসময় দুধ আর চিনি দেয়। তাহলে রং চা বানাবে কীভাবে?',
    picked1: 'আপনার চয়েস: {{choice}}। চালান চাপুন আর দেখুন অর্ডারটা কীভাবে বানানো হয়।',
    'l1-order': 'রানা অর্ডার নেয়: {{who}} চায় {{drink}}। সে ওই পানীয়ের নিজস্ব রেসিপিটা call করে।',
    'l1-boil': 'এই কপি পানি ফোটায় {{temp}}°C পর্যন্ত। ঠিক এই লাইনটাই অন্য কপিতেও বসে আছে।',
    'l1-boil-cold':
      'makeCoffee() এখনো ৮০°C-তে ফোটায়: ফিক্স গেছে শুধু makeCha()-তে। একই ধাপের দুটো কপি, ঠিক হয়েছে কেবল একটা।',
    'l1-brew-cha': 'makeCha() চা-পাতা ৪ মিনিট ভেজায়।',
    'l1-brew-coffee': 'makeCoffee() কফি পাউডার গুলে দেয়।',
    'l1-brew-late': 'makeCoffee() এখন কফি গোলে, তাও খালি কেতলিতে। কাপে তো আগেই শুধু গরম পানি চলে গেছে।',
    'l1-pour': 'কাপে ঢালা: আরেকটা লাইন যেটা দুবার লেখা, প্রতি রেসিপিতে একবার।',
    'l1-pour-early':
      'এই কপি কিছু ভেজানোর আগেই ঢেলে দেয়, তাই কাপে যায় শুধু গরম পানি। হাতে টাইপ করা কপির ক্রম কেউ চেক করে না।',
    'l1-extras': 'দুধ আর চিনি পড়ে। কাপ রেডি।',
    'l1-extras-skip': 'মিতুর জন্য নতুন if (!rong) সত্যি, তাই makeCha() দুধ-চিনি বাদ দেয়।',
    'l1-extras-sweet': 'makeCha()-র কিছু বাদ দেওয়ার কোনো উপায় নেই: মিতুর রং চায়ে দুধ আর চিনি পড়ে যায়।',
    serve: 'রানা কাপ এগিয়ে দেয়। {{who}} পেল {{drink}}। দারুণ কাপ!',
    'react-lukewarm': 'নুসরাত চুমুক দেয়: কুসুম গরম। একটা কপি ফিক্স পেয়েছে, অন্যটা পায়নি।',
    'react-plain': 'রহিম পায় দুধ মেশানো গরম পানি: কফি তার কাপে পৌঁছায়ইনি।',
    'react-sweet': 'মিতু দুধ-চিনির স্বাদ পেয়ে কাপ ফেরত দেয়।',
    'react-tap': 'নুসরাতের কফিতে কলের পানির স্বাদ: এর পানি ফিল্টারের ভেতর দিয়ে যায়ইনি।',
    'l1-ok-1': 'ভালো কফি: {{coins}}! কিন্তু একই ফিক্স দুবার করতে হলো, প্রতিটা কপিতে একবার।',
    'l1-ok-2': 'ভালো কফি: {{coins}}! এবার সুমন ক্রম ঠিক টাইপ করেছে। সবসময় করবে, এমন কোনো নিশ্চয়তা নেই।',
    'l1-ok-3': 'ভালো রং চা: {{coins}}! কিন্তু if-টা আছে শুধু makeCha()-তে। ব্ল্যাক কফি চাইলে makeCoffee()-তেও একই if লাগবে।',
    'l1-fail-fixCha':
      '😵 ফোটানোর ধাপটা দুটো রেসিপিতেই কপি করা, তাই এক কপির ফিক্স অন্য কপিতে কখনো পৌঁছায় না। প্রতিটা কমন ধাপ প্রতিটা কপিতে ঠিক করতে হয়।',
    'l1-fail-orderPourFirst':
      '😵 প্রতিটা কপি নিজের ক্রম নিজে রাখে, আর কেউ সেটা চেক করে না। ভেজানোর আগে ঢাললে কাপে যায় শুধু গরম পানি।',
    'l1-fail-rongNothing':
      '😵 যে রেসিপি সবসময় চারটা ধাপই চালায়, সেটা দিয়ে রং চা হয় না। কপিতে হাতে লেখা একটা নতুন if লাগবে।',
    'level1-done':
      'লেভেল শেষ! সব কাপ ঠিক হয়েছে, কিন্তু কমন ধাপগুলো থাকে দুটো কপিতে, আর প্রতিটা ফিক্স আর প্রতিটা ক্রম ঠিক রাখতে হয় হাতে হাতে।',

    // Level 2: Template Method
    'idle2-1': 'Coffee হলো দ্বিতীয় HotDrink। এটাকে কোন কোন method লিখতে হবে?',
    'idle2-2': 'আজ থেকে সব পানীয়তে ফিল্টার করা পানি লাগবে। ফিল্টার কোথায় বসবে?',
    'idle2-3': 'মিতু দুধও চায় না, চিনিও না। prepare() ওই ধাপটা বাদ দেবে কীভাবে?',
    picked2: 'আপনার চয়েস: {{choice}}। চালান চাপুন আর দেখুন prepare() কীভাবে পানীয়ের কাছে call পাঠায়।',
    order: 'রানা অর্ডার নেয়: {{who}} চায় {{drink}}। সে শুধু drink.prepare() call করে; রেসিপি তার জানার দরকার নেই।',
    prepare:
      'HotDrink.prepare() শুরু হয়: এটাই template method। ধাপগুলোর ক্রম লেখা আছে এখানে, শুধু এখানেই: ফোটানো, ভেজানো, ঢালা, শেষের জিনিস।',
    boil: 'ধাপ ১ চলে HotDrink-এর ভেতরেই: boilWater() কমন, তাই প্রতিটা পানীয় একইভাবে ১০০°C-তে ফোটে।',
    'boil-filtered':
      'ধাপ ১ চলে HotDrink-এ: boilWater() পানি ফিল্টার করে ১০০°C-তে ফোটায়। একবার লেখা, {{cls}} সহ সব পানীয় এটা ব্যবহার করে।',
    'boil-tap':
      'HotDrink.boilWater()-এ কোনো ফিল্টার নেই: ওটা গেছে Cha.brew()-এ, অথচ এই অর্ডারটা {{cls}}। কফির পানি সরাসরি কল থেকে আসে।',
    'brew-cha': 'ধাপ ২ abstract: prepare() call করে brew(), আর Cha সেটা পূরণ করে: চা-পাতা, ৪ মিনিট।',
    'brew-coffee': 'ধাপ ২ abstract: prepare() call করে brew(), আর Coffee সেটা পূরণ করে: কফি পাউডার, গুলে দেওয়া।',
    'brew-lemon': 'ধাপ ২ abstract: prepare() call করে brew(), আর নতুন LemonCha সেটা পূরণ করে: হালকা, ২ মিনিট।',
    'brew-missing':
      'prepare() call করে brew(), কিন্তু Coffee সেটা কখনো লেখেনি। কিছুই ভেজানো হয় না। (Java বা C#-এ compiler তো Coffee বানাতেই দিত না।)',
    pour: 'ধাপ ৩ আবার HotDrink-এ: pourInCup() কমন। ভেজানো পানীয়টা ({{drink}}) কাপে যায়।',
    'pour-plain': 'pourInCup() কেতলিতে যা আছে তাই ঢালে: শুধু গরম পানি, কারণ কিছুই ভেজানো হয়নি।',
    'hook-default':
      '{{cls}} hook-টা override করেনি, তাই HotDrink-এর default wantsExtras() দেয় true: শেষের ধাপটা চলবে।',
    'hook-cha': 'prepare() hook-কে জিজ্ঞেস করে: দুধ চায়ের জন্য Cha.wantsExtras() দেয় true।',
    'hook-rong':
      'prepare() hook-কে জিজ্ঞেস করে: রং চায়ের জন্য Cha.wantsExtras() দেয় false। skeleton একই থাকে; শুধু একটা ধাপ বন্ধ হয়ে যায়।',
    'hook-ignored':
      'Cha নিজের prepare() বসাতে চেয়েছিল, কিন্তু prepare() final: কোনো পানীয় skeleton override করতে পারে না। এটা আগের মতোই চলে আর addExtras() call করে।',
    skip: 'hook না বলেছে, তাই prepare() addExtras() বাদ দেয়। একই ক্রম, একই কোড, শুধু একটা ধাপ বাদ।',
    'extras-cha': 'ধাপ ৪: prepare() call করে addExtras(), আর Cha দেয় দুধ আর চিনি।',
    'extras-coffee': 'ধাপ ৪: prepare() call করে addExtras(), আর Coffee দেয় দুধ আর চিনি।',
    'extras-lemon': 'ধাপ ৪: prepare() call করে addExtras(), আর LemonCha দেয় লেবু আর চিনি। দুধ নেই।',
    'extras-sweet': 'prepare() সবসময়ের মতো addExtras() call করে: মিতুর রং চায়ে দুধ আর চিনি পড়ে যায়।',
    'l2-ok-1': 'ভালো কফি: {{coins}}! Coffee লিখেছে দুটো method; ফোটানো, ঢালা আর ক্রম এসেছে HotDrink থেকে।',
    'l2-ok-2': 'ভালো কফি: {{coins}}! ফিল্টার লেখা হয়েছে একবার, HotDrink-এ, আর Coffee একটা লাইনও না বদলে সেটা পেয়ে গেছে।',
    'l2-ok-3': 'ভালো রং চা: {{coins}}! hook একটা ধাপ বন্ধ করেছে; prepare() নিজে একটুও বদলায়নি।',
    'l2-fail-extrasOnly':
      '😵 brew() ঠিক সেই ধাপ যেটা পানীয় ভেদে আলাদা, তাই HotDrink এটাকে abstract রাখে আর প্রতিটা পানীয়কে এটা লিখতেই হয়। Coffee লেখে brew() আর addExtras(); বাকিটা আসে HotDrink থেকে।',
    'l2-fail-filterCha':
      '😵 Cha.brew() চলে শুধু চায়ের বেলায়। যে নিয়ম সব পানীয়ের, সেটা বসবে কমন ধাপে, HotDrink.boilWater()-এ: একবার লিখলেই সব পানীয়তে পৌঁছায়।',
    'l2-fail-ownPrepare':
      '😵 skeleton পানীয়দের বদলানোর জিনিস না: prepare() final। একটা অর্ডারের জন্য একটা ধাপ বদলাতে base class একটা hook দেয়, wantsExtras(), আর Cha সেটা override করে।',
    'level2-done':
      'লেভেল শেষ! prepare() ক্রমটা একবারই ঠিক করে দিয়েছে। কমন ধাপ লেখা হয়েছে একবার, পানীয়গুলো লিখেছে শুধু যা আলাদা, আর একটা hook একটা ধাপ বন্ধ করেছে।',

    // Level 3: a new drink
    'build-q1': 'করিম মামা লেবু চা চায়। প্রথম প্রশ্ন: LemonCha আসলে কী?',
    'wrong-q1-copyRecipe':
      'এ তো আবার লেভেল ১: চারটা ধাপের তৃতীয় একটা পুরো কপি, আর ১০০°C আর ফিল্টারের ফিক্স আরেকবার টাইপ করা।',
    'wrong-q1-editPrepare':
      'prepare() সব পানীয়ের কমন skeleton। এর ভেতরে if (lemon) মানে প্রতিটা নতুন পানীয়ের জন্য পুরনো কোড এডিট করা।',
    'build-q2':
      'ঠিক: LemonCha, HotDrink-কে extend করে, তাই prepare(), boilWater() আর pourInCup() ফ্রিতে পাওয়া যায়। এবার: এটা কোন কোন method লিখবে?',
    'wrong-q2-allFour':
      'boilWater() আর pourInCup() কমন, আর prepare() final: LemonCha এগুলো লিখতে পারে না, লেখার দরকারও নেই। এটা লেখে শুধু যে ধাপগুলো আলাদা।',
    'wrong-q2-extrasOnly':
      'brew() abstract: প্রতিটা পানীয়কে বলতে হয় সে কী ভেজাবে। লেবু চায়ে হালকা করে ভেজাতে হয়, নইলে লেবু দিলে তেতো হয়ে যায়।',
    'build-ready':
      'হয়ে গেছে: LemonCha হলো ২টা method সহ ১টা নতুন class। HotDrink, Cha আর Coffee: ০ লাইন এডিট। “লেবু চায়ের কর্নার খুলুন” চাপুন।',
    'build-done': 'LemonCha তৈরি। চালান চাপুন: তানিয়ার অর্ডার যায় সেই একই prepare()-এর ভেতর দিয়ে।',
    'idle3-1': 'তানিয়া প্রথম লেবু চা চায়। চালান চাপুন।',
    'idle3-2': 'ইন্সপেক্টর কেতলির দিকে তাকিয়ে আছে, আর রহিম লেবু চা অর্ডার করে। চালান চাপুন।',
    'idle3-3': 'মিতু লেবু চা খেয়ে দেখছে। চালান চাপুন।',
    'l3-done-1': 'ভালো লেবু চা: {{coins}}! LemonCha লিখেছে দুটো method; prepare() চলেছে ঠিক চা আর কফির মতো।',
    'l3-done-2':
      'ভালো লেবু চা: {{coins}}! ফিল্টার করা পানি, ১০০°C: ইন্সপেক্টরের নিয়মগুলো LemonCha পেয়েছে HotDrink থেকে, নিজে একটা লাইনও না লিখে।',
    'l3-done-3': 'ভালো লেবু চা: {{coins}}! LemonCha hook override করেনি, তাই default-ই লেবুটা রেখে দিয়েছে।',
    'level3-done':
      'গেম শেষ! ধাপগুলোর ক্রম থাকে একটা template method-এ, কমন ধাপ লেখা হয় একবার, আর নতুন পানীয় মানে শুধু আলাদা ধাপগুলো নিয়ে একটা class।',
  },

  codeComments: {
    abstractClass: 'AbstractClass: সব পানীয়ের রেসিপির skeleton',
    templateMethod: 'template method: ধাপের ক্রম থাকে শুধু এখানে',
    skeletonFinal: 'final: কোনো পানীয় ক্রম বদলাতে পারে না',
    skeletonNonVirtual: 'virtual না: কোনো পানীয় override করতে পারে না',
    skeletonNoFinal: 'এখানে final নেই: নিয়ম হলো, পানীয়রা এটা override করে না',
    skeletonFunc: 'সাধারণ function: কোনো পানীয় এটা বদলাতে পারে না',
    skeletonExt: 'protocol requirement না: কোনো পানীয় এটা বদলাতে পারে না',
    subclassFills: 'এই ধাপ প্রতিটা পানীয় নিজে পূরণ করে',
    hookAsks: 'ধাপটা চলবে কি না, hook ঠিক করে',
    sharedSteps: 'কমন ধাপ: একবার লেখা, সব পানীয় ব্যবহার করে',
    filterOnce: 'ফিল্টার + ১০০°C: সব পানীয়ের জন্য এক জায়গায়',
    abstractSteps: 'যে ধাপগুলো আলাদা: প্রতিটা পানীয়কে লিখতেই হবে',
    hookDefault: 'hook: একটা default, পানীয় চাইলে override করে',
    concreteClasses: 'ConcreteClass: শুধু যে ধাপগুলো আলাদা',
    rongNoExtras: 'রং চা: দুধ নেই, চিনি নেই',
    client: 'Client: কাউন্টার শুধু prepare() call করে',
    sameCall: 'সব পানীয়ের জন্য একই call',
    rahimCoffee: 'রহিমের কফি',
    mituRong: 'মিতুর রং চা',
    withoutIntro: 'প্যাটার্ন ছাড়া: প্রতিটা পানীয়ের পুরো রেসিপি',
    fixHere: '১০০°C-এর ফিক্স এখানে…',
    copyPaste: 'makeCha() থেকে কপি করে এডিট করা',
    fixAgain: '…আর একই ফিক্স আবার এখানে',
    orderByHand: 'প্রতিটা কপিতে ক্রম হাতে টাইপ করা',
    patchRong: 'রং চা: একটা if, শুধু এই কপিতে',
    eachOrder: 'প্রতিটা অর্ডার নিজের কপি call করে',
    withoutNext: 'লেবু চা? চারটা ধাপের তৃতীয় কপি',
    withAdd: 'নতুন পানীয়: একটা নতুন class',
    newClass: 'আরেকটা HotDrink',
    lightBrew: 'হালকা করে ভেজানো, যাতে লেবু তেতো না হয়',
    lemonExtras: 'লেবু আর চিনি, দুধ নেই',
    oldUnchanged: 'পুরনো কোড: একটা লাইনও এডিট হয়নি',
    defaultHook: 'LemonCha default hook রাখে: true',
    restSame: 'boilWater(), pourInCup(): অপরিবর্তিত',
    othersSame: 'অপরিবর্তিত',
    taniaLemon: 'তানিয়ার লেবু চা',
    withZero: 'পুরনো কোড এডিট: ০ লাইন',
  },

  compare: {
    without: {
      title: 'প্রতিটা পানীয়ের পুরো রেসিপি',
      points: [
        'makeCha() আর makeCoffee() দুটোতেই চারটা ধাপ পুরোটা লেখা: ফোটানো, ভেজানো, ঢালা, শেষের জিনিস।',
        'কমন ধাপগুলো (ফোটানো, ঢালা) কপি করা, তাই ১০০°C-এর মতো একটা ফিক্স প্রতিটা কপিতে করতে হয়, আর একটা কপি ভুলে গেলেই কুসুম গরম কফি।',
        'প্রতিটা কপি নিজের ক্রম নিজে রাখে; কোনো কপি ভেজানোর আগে ঢেলে দিলে কেউ আটকায় না।',
        'প্রতিটা নতুন পানীয় (লেবু চা) মানে আরেকটা পুরো কপি, আর প্রতিটা ভ্যারিয়েশন (রং চা) মানে একটা কপির ভেতরে আরেকটা if।',
      ],
    },
    with: {
      title: 'একটা skeleton, পানীয়রা ধাপ পূরণ করে',
      points: [
        'HotDrink.prepare() হলো template method: এটা ধাপগুলো নির্দিষ্ট ক্রমে call করে, আর কোনো পানীয় সেটা বদলাতে পারে না।',
        'কমন ধাপগুলো (boilWater(), pourInCup()) লেখা হয় একবার; ফিল্টারের মতো নতুন নিয়ম সব পানীয়তে পৌঁছে যায়।',
        'প্রতিটা পানীয় লেখে শুধু যে abstract ধাপগুলো আলাদা: brew() আর addExtras()।',
        'একটা hook (wantsExtras()) দিয়ে পানীয় একটা ধাপ বন্ধ করতে পারে, আর নতুন পানীয় মানে একটা নতুন class, পুরনো কোডে ০ লাইন এডিট।',
      ],
    },
    benefit:
      'Template Method একটা algorithm-এর ক্রম আর কমন ধাপগুলো এক জায়গায় রাখে, আর শুধু আলাদা ধাপগুলো subclass-দের হাতে ছেড়ে দেয়। ফিক্স হয় একবার, কোনো variant ভুল ক্রমে ধাপ চালাতে পারে না, আর নতুন variant মানে ছোট্ট একটা class।',
    whenToUse: [
      'কয়েকটা class একই ধাপ একই ক্রমে চালায় আর শুধু কয়েকটা ধাপে আলাদা (PDF বা CSV-তে রিপোর্ট এক্সপোর্ট, পেমেন্টের ফ্লো, ডেটা ইমপোর্টের কাজ, গেমের টার্ন)।',
      'আপনি ধাপগুলোর ক্রম পাকা করে দিতে চান, আর subclass-দের শুধু নির্দিষ্ট কিছু ধাপ বদলাতে দিতে চান, দরকারে ঐচ্ছিক ধাপের জন্য hook সহ।',
      'variant-গুলোর মধ্যে আগে থেকেই অনেক কপি করা কোড আছে। (ধাপগুলো পুরোপুরি আলাদা হলে, বা runtime-এ বদলাতে হলে, Strategy বেশি মানায়।)',
    ],
  },
}
