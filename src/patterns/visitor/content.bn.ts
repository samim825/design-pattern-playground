import type { DeepPartial } from '@/types/pattern'
import type { VisitorContent } from './content.en'

// Technical terms stay in English (visitor, visit method, accept, double dispatch, class, interface, operation…).
// Class and method names (Cart, Food, Clothing, Electronics, VatVisitor, EidDiscountVisitor, accept(), visitFood()…)
// are never translated. Never glue a Bangla suffix onto a {{placeholder}}; rephrase instead.
// Anything missing here falls back to content.en.ts automatically.
export const bn: DeepPartial<VisitorContent> = {
  title: 'Visitor',
  tagline: 'নিয়মটা জিনিসগুলোর কাছে পাঠিয়ে দিন: একটা VatVisitor পুরো কার্ট ঘুরে আসে, আর প্রতিটা জিনিস নিজের type-এর visit method-টা call করে।',
  intent:
    'অনেক রকম object-এর ওপর যে operation চলে, সেটা ওদের class থেকে বের করে আলাদা একটা visitor-এ রাখুন। প্রতিটা element শুধু visitor-কে accept করে আর নিজের type-এর visit method call করে (double dispatch), তাই নতুন operation মানে একটা নতুন visitor class, element-গুলোতে কোনো এডিট নেই।',

  scenario: {
    title: 'মিরপুর ১০-এর শাপলা সুপারস্টোরে ঈদের কেনাকাটা',
    paragraphs: [
      'ঈদের দুই দিন আগে মিরপুর ১০-এর শাপলা সুপারস্টোরে পা ফেলার জায়গা নেই, ক্যাশে বসে আছে করিম। নুসরাতের কার্টে চিনিগুঁড়া চাল (৳৬০০), ভাইয়ের জন্য একটা পাঞ্জাবি (৳২,০০০) আর একটা রাইস কুকার (৳৩,০০০)। ওর পেছনে রহিমের হাতে শাড়ি, সিলিং ফ্যান আর খেজুর, আর মিতুর কাছে লাচ্ছা সেমাই, থ্রি-পিস আর একটা ফোন চার্জার।',
      'প্রতিটা জিনিসে VAT বসবে, আর রেটটা নির্ভর করে জিনিসের type-এর ওপর: খাবারে ৫%, কাপড়ে ১০%, ইলেকট্রনিক্সে ১৫%। তারপর মালিক ঘোষণা দিলেন ঈদ ডিসকাউন্ট: কাপড়ে ১০% ছাড়, ইলেকট্রনিক্সে ৫%, খাবারে কিছু না। এর প্রতিটাই একটা নতুন operation, যেটা কার্টের সব জিনিসের ওপর চালাতে হয়, আর VAT ইন্সপেক্টর রসিদগুলোর দিকে কড়া নজর রাখছেন।',
      'প্রতিটা operation যদি জিনিসের class-গুলোর ভেতরে থাকে, তাহলে প্রতিটা নতুন নিয়মের জন্য Food, Clothing আর Electronics আবার খুলতে হয়, আর একটা class বাদ পড়লেই ক্যাশ আটকে যায়। Visitor প্যাটার্ন প্রতিটা operation-কে নিজের একটা class-এ রাখে, একটা visitor, যেটা পুরো কার্ট ঘুরে বেড়ায়। জিনিসটা শুধু জানে কীভাবে visitor-কে accept করতে হয়, আর নিজের type-এর জন্য বানানো visit method-টা call করে।',
    ],
    problem:
      'একটা নির্দিষ্ট কয়েক type-এর object-এর ওপর যখন অনেক operation চালাতে হয়, তখন প্রতিটা operation class-গুলোর ভেতরে রাখলে প্রতিটা নতুন operation-এর জন্য সব class এডিট করতে হয়। একটা operation-এর নিয়মগুলো ছড়িয়ে পড়ে নানা class-এ, আর কোনো class বাদ পড়লে সেটা runtime-এ গিয়ে ভাঙে।',
  },

  visual: {
    // Game HUD
    levelsLabel: 'গেমের লেভেল',
    levelLabel: 'লেভেল {{n}}',
    level1Title: 'নিয়ম জিনিসের ভেতরে',
    level2Title: 'VatVisitor প্রতিটা জিনিসে যায়',
    level3Title: 'নতুন visitor: ঈদ ডিসকাউন্ট',
    level1Goal:
      'এখনো কোনো প্যাটার্ন নেই: প্রতিটা item class নিজের VAT নিজেই হিসাব করে, vat()-এ। প্রতি টার্নে একটা নতুন নিয়ম আসে; হাতে হাতে কোথায় লিখবেন ঠিক করুন, তারপর দেখুন করিম কার্টের বিল করছে।',
    level2Goal:
      'এখন জিনিসগুলোতে আছে শুধু accept(v), আর VAT-এর সব নিয়ম একটাই VatVisitor-এ। প্যাটার্নের লেভেলের সিদ্ধান্তটা নিন, তারপর দেখুন visitor কীভাবে কার্ট ঘুরে আসে।',
    level3Goal:
      'ঈদ সেল শুরু: কাপড়ে ১০% ছাড়, ইলেকট্রনিক্সে ৫%, খাবারে কিছু না। দুটো প্রশ্নের উত্তর দিয়ে EidDiscountVisitor বানান, তারপর তিনটা কার্টের বিল করুন।',
    locked: 'লক করা',
    earned: 'সঠিক রসিদের বিক্রি',
    restart: 'গেম আবার শুরু',
    turnOf: 'কার্ট {{n}}/{{total}}',

    // The story
    tillTitle: 'ক্যাশে করিম',
    tillWho: 'কার্ট স্ক্যান করে একটাই call দেয়। কোনো রেট নিজে হিসাব করে না।',
    cartLine: '{{who}} · {{count}}টা জিনিস · {{sub}}',
    whoNusrat: 'নুসরাত',
    whoRahim: 'রহিম',
    whoMitu: 'মিতু',
    itemRice: 'চিনিগুঁড়া চাল ৫ কেজি',
    itemPanjabi: 'পাঞ্জাবি',
    itemCooker: 'রাইস কুকার',
    itemSaree: 'শাড়ি',
    itemFan: 'সিলিং ফ্যান',
    itemDates: 'খেজুর ১ কেজি',
    itemSemai: 'লাচ্ছা সেমাই',
    itemThreePiece: 'থ্রি-পিস',
    itemCharger: 'ফোন চার্জার',
    receiptLabel: 'রসিদ',
    receiptVat: 'VAT',
    receiptOff: 'ঈদ ছাড়',
    receiptPay: 'মোট দিতে হবে',
    receiptWaiting: 'বাকি',
    receiptSkipped: 'বাদ গেছে',
    receiptCrash: 'ক্র্যাশ',
    rateVat: '{{rate}} VAT',
    rateOff: '{{rate}} ছাড়',
    rateNone: 'ছাড় নেই',
    rateFlat: 'সব জিনিসে ১০%',
    ruleUnder500: '৳৫০০-এর কম হলে ৳০',
    noDiscount: '✗ লেখা হয়নি',
    neverCalled: '✗ কেউ call করে না',
    editedTag: 'এডিট',
    copiedTag: 'কপি',
    newTag: 'নতুন',
    notBuilt: 'এখনো বানানো হয়নি',
    implementsLine: 'implements CartVisitor',
    totalField: 'total',
    vatSameChip: 'VatVisitor: অপরিবর্তিত',
    itemsLabel: 'জিনিসগুলো (ConcreteElement)',
    itemsLabelL1: 'জিনিসের class-গুলো',
    scatterChip: 'VAT-এর নিয়ম ৩টা class-এ ছড়ানো',
    skipRuleChip: '৳৫০০-এর কম সব জিনিস বাদ দেয়',
    cartLoopFor: 'প্রতিটা জিনিসের জন্য:',
    itemNo: 'জিনিস {{n}}',
    acceptSkipped: '✗ accept() বাদ পড়েছে',
    crashBubble: '💥 TypeError: item.discount is not a function',
    happyVat: '😊 “প্রতিটা জিনিসে ঠিক VAT। ঈদ মোবারক!”',
    happyDisc: '😊 “ঈদ ছাড় একদম ঠিক আছে। ধন্যবাদ!”',
    reactFlat: '🧐 VAT ইন্সপেক্টর: “চালে ১০%, রাইস কুকারেও ১০%? রেট তো ভুল!”',
    reactCrash: '😤 রহিম: “ক্যাশ আটকে গেল! আমার ঈদ ছাড় কোথায়?”',
    reactSkip: '🧐 VAT ইন্সপেক্টর: “চার্জার তো ইলেকট্রনিক্স: ১৫% VAT, ফ্রি না!”',
    reactDirect: '🧐 VAT ইন্সপেক্টর: “পাঞ্জাবি আর রাইস কুকারে খাবারের রেট?”',
    reactCloth: '🧐 VAT ইন্সপেক্টর: “সিলিং ফ্যানে শাড়ির রেটে VAT?”',
    reactIgnored: '😕 মিতু: “সেমাই তো এখন VAT-ফ্রি। তাহলে VAT কেন?”',

    // Roles and nodes
    clientRole: 'Client',
    noPatternRole: 'প্যাটার্ন ছাড়া',
    structureRole: 'ObjectStructure',
    elementRole: 'ConcreteElement',
    visitorRole: 'ConcreteVisitor',

    // Situations
    situationLabel: 'ক্যাশ কাউন্টারে',
    'sit1-1':
      'VAT-এর নতুন নিয়ম: খাবারে ৫%, কাপড়ে ১০%, ইলেকট্রনিক্সে ১৫%। VAT-এর কোনো কোড এখনো নেই, আর লাইনে প্রথমে নুসরাত।',
    'sit1-2':
      'মালিক ঈদ ডিসকাউন্ট ঘোষণা দিলেন: কাপড়ে ১০% ছাড়, ইলেকট্রনিক্সে ৫%, খাবারে কিছু না। নতুন eidSale() প্রতিটা জিনিসের কাছে discount() চায়। এবার রহিম।',
    'sit1-3':
      'নতুন একটা (বানানো) নিয়ম: ৳৫০০-এর কম দামের খাবারে VAT নেই। মিতুর কাছে ৳২০০-র লাচ্ছা সেমাই, আর ৳৪০০-র একটা ফোন চার্জার।',
    'sit2-1':
      'দোকানের কোডে এখন একটা VatVisitor আছে, প্রতিটা item type-এর জন্য একটা করে visit method। নুসরাত আবার একই কার্ট নিয়ে এসেছে। কার্ট প্রতিটা জিনিসের হাতে visitor-কে দেয় কীভাবে?',
    'sit2-2': 'সুমন তাড়াহুড়ায় Clothing কপি করে Electronics লিখেছে। রহিমের কার্টে একটা সিলিং ফ্যান।',
    'sit2-3': '৳৫০০-এর নিয়মটা এবার নতুন কোডে আসছে: ৳৫০০-এর কম দামের খাবারে VAT নেই। মিতু আবার সেমাই কিনছে।',
    'sit3-1': 'ঈদ সেল চলছে। নতুন visitor দিয়ে নুসরাতের কার্টের বিল হচ্ছে।',
    'sit3-2': 'রহিমের শাড়ি আর ফ্যানে ঈদ ছাড় পড়বে, খেজুরে না।',
    'sit3-3': 'মিতুর থ্রি-পিস আর চার্জার: নতুন visitor কত ছাড় দেয়?',

    // Questions and choices
    yourChoice: 'আপনার পছন্দ',
    'ask1-1': 'VAT-এর কোড কোথায় যাবে?',
    'ask1-2': 'কোন কোন class-এ discount() method বসবে?',
    'ask1-3': '৳৫০০-এর নিয়মটা কোথায় যাবে?',
    'ask2-1': 'Cart.checkout(v) প্রতিটা জিনিসের জন্য কী call করে?',
    'ask2-2': 'Electronics.accept(v)-এর ভেতরে কী থাকবে?',
    'ask2-3': '৳৫০০-এর নিয়মটা এখন কোথায় যাবে?',
    optVatEach: 'প্রতিটা class-এ একটা vat(): Food ৫%, Clothing ১০%, Electronics ১৫%',
    optVatFlat: 'সব জিনিসের জন্য একটাই কমন vat(): দাম × ১০%',
    optDiscAll: 'তিনটা class-এই (Food-এর discount() দেয় ০)',
    optDiscTwo: 'শুধু Clothing আর Electronics: খাবারে তো ছাড় নেই',
    optRuleFood: 'Food.vat()-এ: দাম ৳৫০০-এর কম হলে ০ return করো',
    optRuleCheckout: 'checkout()-এ: ৳৫০০-এর কম যেকোনো জিনিসে vat() বাদ দাও',
    optAccept: 'item.accept(v): জিনিসটা নিজের type নিজেই জানে',
    optVisitDirect: 'v.visitFood(item): visitor নিজেই বুঝে নেবে',
    optVisitElec: 'v.visitElectronics(this)',
    optVisitCloth: 'v.visitClothing(this), Clothing থেকে যেমন কপি করা',
    optRuleVisitor: 'VatVisitor.visitFood()-এ: VAT-এর সব নিয়ম ওখানেই',
    optRuleElement: 'Food class-এ একটা নতুন vat() method',

    // Result
    resultOk: 'রসিদ ঠিক আছে: {{who}} দিচ্ছে {{pay}}।',
    resultFlat: 'ভুল VAT: এক রেট দিয়ে তিন type-এর জিনিস চলে না!',
    resultCrash: 'ক্যাশ ক্র্যাশ: Food-এ discount() নেই!',
    resultSkip: 'ভুল VAT: চার্জারটা VAT ছাড়াই বেরিয়ে গেল!',
    resultDirect: 'ভুল VAT: সব জিনিসে খাবারের রেট বসেছে!',
    resultCloth: 'ভুল VAT: ফ্যানে কাপড়ের রেট বসেছে!',
    resultIgnored: 'ভুল VAT: Food.vat() কেউ call-ই করেনি!',

    // Builder (level 3)
    builderTitle: 'EidDiscountVisitor বানান',
    builderStep1: 'ধাপ ১ · EidDiscountVisitor জিনিসটা কী?',
    builderStep2: 'ধাপ ২ · আর কী বদলাতে হবে?',
    q1: 'ঈদ ডিসকাউন্ট কার্টের সব জিনিসের ওপর একটা নতুন operation। EidDiscountVisitor তাহলে কী?',
    q1Visitor: 'একটা নতুন class, যেটা CartVisitor implement করে',
    q1Methods: 'প্রতিটা item class-এ একটা discount() method যোগ করা',
    q1IfVat: 'VatVisitor-এর ভেতরে একটা if (eid) শাখা',
    q2: 'EidDiscountVisitor লেখে visitFood(), visitClothing() আর visitElectronics()। আর কী বদলাতে হবে?',
    q2None: 'কিছুই না: প্রতিটা জিনিসের accept(v) যেকোনো visitor-কেই call করে',
    q2Accept: 'প্রতিটা জিনিসে দ্বিতীয় একটা method, acceptDiscount()',
    q2Cart: 'Cart.checkout()-এ ডিসকাউন্টের জন্য একটা if',
    editsLine: 'EidDiscountVisitor: ১টা নতুন class, ৩টা visit method',
    oldCodeLine: 'পুরোনো কোডে এডিট: ০ লাইন (Food, Clothing, Electronics, Cart, VatVisitor)',
    serveIt: 'ঈদ সেল শুরু করুন',

    // Turn
    playButton: 'চালান',
    nextTurn: 'পরের কার্ট',
    finishLevel: 'লেভেল শেষ করুন',
    tryAgain: 'আবার চেষ্টা করুন',

    // Level end
    levelDone: 'লেভেল {{n}} শেষ!',
    nextLevel: 'পরের লেভেল',
    replayLevel: 'এই লেভেল আবার খেলুন',
    playAgain: 'লেভেল ১ থেকে আবার খেলুন',
    l1Teaser:
      'সব রসিদ ঠিক হয়েছে, কিন্তু প্রতিটা নতুন নিয়মের জন্য item class-গুলো আবার খুলতে হয়েছে: ৩টা class-এ vat(), ৩টা class-এ discount()। এবার মালিক চান লয়্যালটি পয়েন্টের নিয়ম। আবার ৩টা class এডিট?',
    l2Summary:
      'জিনিসগুলো একটা করে লাইন লিখেছে, accept(v), আর তারপর আর কখনো বদলায়নি। কার্ট কোনো type চেক করেনি, প্রতিটা জিনিস নিজের type-এর visit method call করেছে, আর ৳৫০০-এর নতুন নিয়মটা গেছে এক জায়গায়: VatVisitor.visitFood()।',
    recapTitle: 'যা শিখলেন',
    recap1:
      'প্যাটার্ন ছাড়া প্রতিটা operation (VAT, ডিসকাউন্ট…) থাকে item class-গুলোর ভেতরে: প্রতিটা নতুন operation সব class এডিট করে, তার নিয়মগুলো ছড়িয়ে থাকে, আর একটা class বাদ পড়লেই ক্যাশ ক্র্যাশ।',
    recap2:
      'Visitor: প্রতিটা element-এর (Food, Clothing, Electronics) একটাই accept(v), যেটা call করে v.visitFood(this), v.visitClothing(this)… এই double dispatch জিনিসের আসল type অনুযায়ী ঠিক method-টা বেছে নেয়, আর কার্টকে কখনো type চেক করতে হয় না।',
    recap3:
      'নতুন operation (EidDiscountVisitor) মানে একটা নতুন class, পুরোনো কোডে ০ লাইন এডিট। উল্টো দিকটাও আছে: নতুন একটা item type (ধরুন Medicine) এলে প্রতিটা visitor-এ একটা নতুন visit method লাগবে। তাই Visitor মানায় যখন type-গুলো স্থির থাকে আর operation একের পর এক আসতে থাকে।',

    whatsHappening: 'কী হচ্ছে',
    note: 'শাপলা সুপারস্টোর, দাম আর VAT ও ডিসকাউন্টের রেট এই উদাহরণের জন্য বানানো।',
  },

  steps: {
    // Level 1: no pattern
    tutorial:
      'এখনো কোনো প্যাটার্ন নেই: VAT-এর কোড থাকতে হবে item class-গুলোর ভেতরে। ঠিক উত্তরটা আগেই বেছে দেওয়া: প্রতিটা class-এ একটা vat(), প্রত্যেকটার নিজের রেট। চালান চাপুন, দেখুন করিম নুসরাতের কার্টের বিল করছে।',
    'idle1-1': 'তিন type-এর জিনিসে তিন রকম VAT রেট। VAT-এর কোড কোথায় যাবে?',
    'idle1-2': 'eidSale() প্রতিটা জিনিসে discount() call করে। কোন কোন class এডিট করবেন?',
    'idle1-3': '৳৫০০-এর কম দামের খাবারে এখন VAT নেই। নিয়মটা কোথায় লিখবেন?',
    picked1: 'আপনি বেছেছেন: {{choice}}। চালান চাপুন, দেখুন ক্যাশে কী হয়।',
    'l1-order-vat':
      'কার্ট নিয়ে এসেছে {{who}}; করিম স্ক্যান করে checkout() call করে। VAT-এর আলাদা কোনো class নেই: checkout() প্রতিটা জিনিসের কাছে তার নিজের vat() চায়।',
    'l1-order-disc':
      'কার্ট নিয়ে এসেছে {{who}}; করিম eidSale() চালায়। এটা প্রতিটা জিনিসের কাছে নিজের discount() চায়, তাই প্রতিটা item class-এ একটা লাগবেই।',
    'l1-call-vat': 'এটা {{cls}} type-এর জিনিস ({{item}}), তাই {{cls}}.vat() চলে: {{price}}-এর {{rate}} মানে {{amount}}। এই type-এর VAT নিয়ম থাকে এই class-এর ভেতরেই।',
    'l1-call-flat-ok': 'কমন vat() সবকিছুতে ১০% ধরে। এই জিনিসটার ({{item}}) জন্য সেটা কাকতালীয়ভাবে ঠিক: {{amount}}।',
    'l1-call-flat-bad':
      'কমন vat() ধরে {{price}}-এর ১০%: {{amount}}। কিন্তু এটা {{cls}} ({{item}}), এর VAT হওয়া উচিত {{right}}।',
    'l1-call-disc': '{{cls}}.discount() চলে: {{price}}-এ {{rate}} ছাড় মানে {{amount}}। এই method-টা আপনি হাতে করে {{cls}}-এ বসিয়েছেন।',
    'l1-call-disc-food': 'Food.discount() দেয় {{amount}}। খাবারে কোনো ছাড় নেই, তবু শুধু eidSale() যেন না ভাঙে সেজন্য একটা নতুন method লিখতে হয়েছে।',
    'l1-crash': 'eidSale() call করে item.discount() ({{item}}), কিন্তু Food-এ তো কেউ সেটা লেখেনি। TypeError: কার্টের মাঝপথেই ক্যাশ আটকে গেল।',
    'l1-call-rule': 'Food.vat() নতুন নিয়মটা চেক করে: দাম {{price}}, ৳৫০০-এর কম, তাই VAT {{amount}}। Food আবার এডিট হলো।',
    'l1-call-skip-ok': 'checkout() এটা বাদ দেয় ({{item}}): দাম ৳৫০০-এর কম। খাবারের জন্য ঠিক, কিন্তু কপালগুণে: checkout() তো type দেখেইনি।',
    'l1-call-skip-bad':
      'checkout() এটাও বাদ দেয় ({{item}}): দাম ৳৫০০-এর কম। কিন্তু এটা {{cls}}, এর VAT হওয়া উচিত {{right}}। নিয়মটা বসেছে এমন জায়গায়, যেখানে type জানা নেই।',
    'l1-add': '{{amount}} রসিদে উঠল। এখন পর্যন্ত মোট: {{total}}।',
    'total-vat': 'রসিদ তৈরি: VAT {{total}}, আর {{who}} দিচ্ছে {{pay}}।',
    'total-disc': 'রসিদ তৈরি: ঈদ ছাড় {{total}}, আর {{who}} দিচ্ছে {{pay}}।',
    'react-flat': 'VAT ইন্সপেক্টর রসিদ দেখলেন: চালে VAT বেশি, রাইস কুকারে কম। এক রেট দিয়ে তিন type চলে না।',
    'react-crash': 'রহিমের কার্টের অর্ধেক পথে ক্যাশ আটকে গেল। একটা class-এ discount() না থাকায় পুরো operation-টাই ফেল।',
    'react-skip': 'VAT ইন্সপেক্টর চার্জারটা ধরে ফেললেন: ইলেকট্রনিক্সে ৳০ VAT। নিয়মটা লেখা হয়েছে এমন জায়গায়, যে type জানে না।',
    'l1-ok-1': 'রসিদ ঠিক: {{coins}}! কিন্তু VAT যোগ করতে তিনটা item class-এই একটা করে vat() method লিখতে হলো।',
    'l1-ok-2': 'রসিদ ঠিক: {{coins}}! আর দ্বিতীয় একটা operation মানে আবার তিনটা class খোলা, এমনকি Food-ও, যেখানে ছাড়ই নেই।',
    'l1-ok-3':
      'রসিদ ঠিক: {{coins}}! Food আরেকবার এডিট হলো। VAT-এর নিয়মগুলো এখন তিনটা আলাদা class-এ; সব একসাথে কেউ দেখতে পায় না।',
    'l1-fail-vatFlat':
      '😵 প্রতিটা item type-এর রেট আলাদা, তাই একটা কমন vat() ঠিক হতে পারে না। প্যাটার্ন ছাড়া প্রতিটা class-কে নিজের VAT কোড নিজেই বয়ে বেড়াতে হয়।',
    'l1-fail-discTwo':
      '😵 eidSale() প্রতিটা জিনিসে discount() call করে, তাই প্রতিটা class-এ ওটা লাগবেই, Food-এও। নতুন operation মানে সব class এডিট, একটাও বাদ দেওয়া যাবে না।',
    'l1-fail-ruleCheckout':
      '😵 checkout() জিনিসের type জানে না, তাই “৳৫০০-এর কম” নিয়মে চার্জারও ধরা পড়ল। নিয়মটা খাবারের, তাই এর জায়গা যেখানে type জানা: Food.vat()।',
    'level1-done':
      'লেভেল শেষ! সব রসিদ ঠিক হয়েছে, কিন্তু VAT আর ডিসকাউন্ট থাকে item class-গুলোর ভেতরে, আর প্রতিটা নতুন নিয়মে ওগুলো আবার এডিট করতে হয়েছে।',

    // Level 2: Visitor
    'idle2-1': 'VAT-এর নিয়মগুলো এখন VatVisitor-এ। Cart.checkout(v) প্রতিটা জিনিসের জন্য কী call করে?',
    'idle2-2': 'Electronics.accept(v)-কে একটা visit method call করতে হবে। কোনটা?',
    'idle2-3': '৳৫০০-এর কম দামের খাবারে VAT নেই। নিয়মটা এখন কোথায় যাবে?',
    picked2: 'আপনি বেছেছেন: {{choice}}। চালান চাপুন, দেখুন visitor কীভাবে কার্ট ঘুরে আসে।',
    order:
      'করিম call করে cart.checkout(new VatVisitor())। VAT-এর সব নিয়ম একটা object হয়ে কার্টে ঢোকে: এটাই visitor।',
    loop: 'Cart.checkout() জিনিসগুলোর ওপর loop চালায় আর প্রত্যেকটায় item.accept(v) call করে। কোনো জিনিসের type কী, সেটা কখনো জিজ্ঞেস করে না।',
    'loop-direct': 'এই Cart accept() বাদ দিয়ে সব জিনিসে সরাসরি v.visitFood(item) call করে। কার্ট আসল type জানে না, তাই আন্দাজে চালায়।',
    accept:
      'visitor পৌঁছাল পরের জিনিসটায় ({{item}}): {{cls}}.accept(v) চলে। জিনিসটা নিজের type জানে, তাই সে call করে v.{{method}}(this)। এটাই double dispatch।',
    'accept-wrong':
      'Electronics.accept(v) কপি করা হয়েছিল Clothing থেকে: এটা call করে v.visitClothing(this)। জিনিসটা ({{item}}) চলে গেল ভুল visit method-এ।',
    'accept-skipped': 'এই জিনিসটাকে ({{item}}) কেউ জিজ্ঞেসই করেনি: accept() বাদ পড়েছে, তাই এর আসল type ({{cls}}) visitor পর্যন্ত পৌঁছায়নি।',
    visit: 'VatVisitor.{{method}}() VAT হিসাব করে: {{price}}-এর {{rate}} মানে {{amount}}। এখন পর্যন্ত মোট: {{total}}।',
    'visit-bad':
      'VatVisitor.{{method}}() ধরে {{rate}}: {{amount}}। কিন্তু জিনিসটা ({{item}}) {{cls}}; এর VAT হওয়া উচিত {{right}}। এখন পর্যন্ত মোট: {{total}}।',
    'visit-rule':
      'visitFood() নতুন নিয়মটা চেক করে: দাম {{price}}, ৳৫০০-এর কম, তাই VAT {{amount}}। নিয়মটা থাকে visitor-এ; Food-এ হাতই দিতে হয়নি।',
    'visit-ignored':
      'Food-এ এখন একটা vat() method আছে, কিন্তু কেউ ওটা call করে না: VAT হিসাব হয় VatVisitor.visitFood()-এ, যেটা এখনো ৫% ধরছে: {{amount}}।',
    total: 'visitor পথে পথে মোট হিসাবটা জমিয়ে এনেছে। করিম পড়ে vat.total: VAT {{total}}, আর {{who}} দিচ্ছে {{pay}}।',
    'react-direct': 'VAT ইন্সপেক্টরের ভ্রু কুঁচকে গেল: পাঞ্জাবি আর রাইস কুকারে খাবারের রেট। কার্ট type আন্দাজ করেছে, আর ভুল আন্দাজ করেছে।',
    'react-cloth': 'VAT ইন্সপেক্টরের ভ্রু কুঁচকে গেল: সিলিং ফ্যানে কাপড়ের রেট। জিনিসটা ভুল visit method call করেছে।',
    'react-ignored': 'সেমাইয়ে VAT দেখে মিতু বিরক্ত। নতুন নিয়মটা গেছে Food.vat()-এ, যেটা এখন আর কেউ call করে না।',
    'l2-ok-1': 'রসিদ ঠিক: {{coins}}! কার্ট শুধু accept() call করেছে, একটাও type চেক করেনি; প্রতিটা জিনিস নিজের visit method নিজেই বেছেছে।',
    'l2-ok-2': 'রসিদ ঠিক: {{coins}}! Electronics.accept() call করে visitElectronics(this), তাই ফ্যানে ইলেকট্রনিক্সের রেট বসেছে।',
    'l2-ok-3': 'রসিদ ঠিক: {{coins}}! নতুন নিয়মটা গেছে VatVisitor.visitFood()-এ: এক জায়গায়, আর Food-এ কোনো এডিট নেই।',
    'l2-fail-visitDirect':
      '😵 কার্ট শুধু জানে তার কাছে CartItem আছে, ওদের আসল type জানে না। item.accept(v) দিলে প্রতিটা জিনিস নিজেই ঠিক visit method call করে।',
    'l2-fail-visitCloth':
      '😵 accept()-এর একটাই কাজ: নিজের type-এর visit method call করা। Electronics-কে call করতে হবে visitElectronics(this)।',
    'l2-fail-ruleElement':
      '😵 Visitor থাকলে জিনিসগুলোতে কোনো VAT কোড থাকে না: checkout চালায় VatVisitor, Food.vat() না। VAT-এর নিয়ম যাবে VatVisitor-এ, visitFood()-এর ভেতরে।',
    'level2-done':
      'লেভেল শেষ! জিনিসগুলো শুধু visitor-কে accept করে, কার্ট কখনো type চেক করে না, আর VAT-এর সব নিয়ম এক class-এ: VatVisitor।',

    // Level 3: a new visitor
    'build-q1': 'ঈদ সেল পুরো কার্টের ওপর একটা নতুন operation। প্রথমে: EidDiscountVisitor জিনিসটা কী?',
    'wrong-q1-methods':
      'এ তো আবার লেভেল ১: Food, Clothing আর Electronics-এ discount(), একটা নতুন operation-এর জন্য তিনটা পুরোনো class এডিট।',
    'wrong-q1-ifVat':
      'VatVisitor-এর কাজ VAT। ওর ভেতরে ঈদের শাখা ঢোকালে এক class দুটো কাজ করবে, আর VAT-এর মোটেও ছাড় মিশে যাবে।',
    'build-q2':
      'ঠিক: EidDiscountVisitor, CartVisitor implement করে আর লেখে visitFood(), visitClothing() আর visitElectronics()। এবার: আর কী বদলাতে হবে?',
    'wrong-q2-accept':
      'accept(v) যেকোনো CartVisitor নেয়, তাই জিনিসগুলো এটাকেও নিতে জানে। প্রতিটা জিনিসে দ্বিতীয় accept method মানে আবার সব class এডিট।',
    'wrong-q2-cart':
      'Cart.checkout(v) এমনিতেই যেকোনো visitor-কে সব জিনিসের কাছে পাঠায়। এখানে if বসালে প্রতিটা নতুন operation-এ কার্ট এডিট করতে হবে।',
    'build-ready':
      'হয়ে গেছে: EidDiscountVisitor মানে ১টা নতুন class, ৩টা visit method। Food, Clothing, Electronics, Cart আর VatVisitor: ০ লাইন এডিট। “ঈদ সেল শুরু করুন” চাপুন।',
    'build-done': 'EidDiscountVisitor তৈরি। চালান চাপুন: এটা নুসরাতের কার্ট ঘুরবে ঠিক VatVisitor-এর মতো করেই।',
    'idle3-1': 'নতুন visitor নিয়ে নুসরাতের কার্ট। চালান চাপুন।',
    'idle3-2': 'রহিমের কার্ট। চালান চাপুন।',
    'idle3-3': 'মিতুর কার্ট। চালান চাপুন।',
    'w-order': 'করিম call করে cart.checkout(new EidDiscountVisitor()): সেই একই checkout(), শুধু visitor আলাদা।',
    'w-visit': 'EidDiscountVisitor.{{method}}(): {{price}}-এ {{rate}} ছাড় মানে {{amount}}। এখন পর্যন্ত ছাড়: {{total}}।',
    'w-visit-none': 'EidDiscountVisitor.visitFood(): খাবারে ঈদ ছাড় নেই, তাই {{amount}}। এখন পর্যন্ত ছাড়: {{total}}।',
    'l3-done-1': 'রসিদ ঠিক: {{coins}}! একদম নতুন একটা operation পুরোনো কার্ট আর পুরোনো জিনিসগুলোর মধ্য দিয়ে চলল, একটাও এডিট ছাড়া।',
    'l3-done-2': 'রসিদ ঠিক: {{coins}}! যে accept(v) call আগে VatVisitor-কে সার্ভ করেছে, এখন সেটাই EidDiscountVisitor-কে করছে।',
    'l3-done-3': 'রসিদ ঠিক: {{coins}}! ডিসকাউন্টের সব নিয়ম এক class-এ। কাল লয়্যালটি পয়েন্টের নিয়ম? আরেকটা visitor।',
    'level3-done':
      'গেম শেষ! প্রতিটা operation থাকে নিজের visitor-এ, প্রতিটা জিনিস ঠিক visit method call করে, আর নতুন operation মানে একটা নতুন class।',
  },

  codeComments: {
    elementIface: 'Element: প্রতিটা জিনিস visitor-কে accept করতে পারে',
    visitorIface: 'Visitor: প্রতিটা item type-এর জন্য একটা visit method',
    concreteElements: 'ConcreteElement: সাধারণ জিনিস, VAT কোড নেই',
    doubleDispatch: 'double dispatch: জিনিসটা নিজের type-এর method call করে',
    concreteVisitor: 'ConcreteVisitor: VAT-এর সব নিয়ম এক class-এ',
    under500: '৳৫০০-এর কম দামের খাবারে VAT নেই',
    objectStructure: 'ObjectStructure: কার্ট visitor-কে প্রতিটা জিনিসের হাতে দেয়',
    noTypeCheck: 'এখানে কোনো type চেক নেই',
    client: 'Client: ক্যাশে করিম',
    nusratCart: 'নুসরাতের কার্ট',
    oneCall: 'একটাই call, visitor যায় প্রতিটা জিনিসে',
    vatTotal: '৬৮০ (৳৩০ + ৳২০০ + ৳৪৫০)',
    withoutIntro: 'প্যাটার্ন ছাড়া: প্রতিটা operation প্রতিটা item class-এর ভেতরে',
    everyClass: 'প্রতিটা class-কে vat() আর discount() লিখতে হবে',
    ruleInFood: '৳৫০০-এর নিয়ম: Food আবার এডিট',
    editedForEid: 'ঈদ সেলের জন্য যোগ করা, শুধু ০ return করতে',
    editedAgain: 'ঈদ সেল: এই class-ও এডিট',
    askEach: 'প্রতিটা জিনিস নিজের VAT নিজে হিসাব করে',
    newOperation: 'নতুন operation: প্রতিটা class-এ নতুন method',
    withoutNext: 'এরপর লয়্যালটি পয়েন্ট? আবার ৩টা class এডিট',
    withAdd: 'নতুন operation: একটা নতুন visitor class',
    newVisitor: 'সেই একই CartVisitor implement করে',
    noFoodOff: 'খাবারে ঈদ ছাড় নেই',
    oldUnchanged: 'পুরোনো কোড, সংক্ষেপে: একটা লাইনও এডিট হয়নি',
    sameAccept: 'সেই একই accept() যেকোনো visitor-কে call করে',
    vatSame: 'অপরিবর্তিত',
    sameCheckout: 'সেই একই checkout(), নতুন visitor',
    eidTotal: '৩৫০ (৳০ + ৳২০০ + ৳১৫০)',
    withZero: 'পুরোনো কোডে এডিট: ০ লাইন',
    tradeOff: 'উল্টো দিক: নতুন item type এলে প্রতিটা visitor-এ visit method লাগবে',
  },

  compare: {
    without: {
      title: 'নিয়ম প্রতিটা জিনিসের ভেতরে',
      points: [
        'Food, Clothing আর Electronics প্রত্যেকে vat() আর discount() বয়ে বেড়ায়: প্রতিটা operation সব item class-এ ছড়ানো।',
        'প্রতিটা নতুন operation (ঈদ ডিসকাউন্ট, লয়্যালটি পয়েন্ট) মানে সব item class এডিট, এমনকি যাদের ওপর প্রায় কোনো প্রভাবই নেই, যেমন ০ return করা Food.discount()।',
        'একটা class বাদ পড়লে ক্যাশেই operation ভেঙে যায়; আর এমন জায়গায় নিয়ম বসালে যেখানে type জানা নেই, সেটা ভুল জিনিসে গিয়ে পড়ে।',
        'একটা operation-এর নিয়মগুলো (VAT-এর সব রেট) অনেক class-এ ছড়ানো, তাই কেউ সব একসাথে দেখতে পায় না।',
      ],
    },
    with: {
      title: 'প্রতিটা operation-এর জন্য একটা visitor',
      points: [
        'প্রতিটা জিনিসের একটাই ছোট্ট method, accept(v), যেটা নিজের type-এর visit method call করে: double dispatch।',
        'একটা operation-এর সব নিয়ম থাকে একটা ConcreteVisitor-এ: VatVisitor-এ VAT-এর সব রেট, EidDiscountVisitor-এ সব ছাড়।',
        'কার্ট (ObjectStructure) শুধু visitor-কে প্রতিটা জিনিসের হাতে দেয়, একটাও type চেক না করে।',
        'নতুন operation মানে একটা নতুন visitor, পুরোনো কোডে ০ লাইন এডিট। উল্টো দিক: নতুন item type এলে প্রতিটা visitor-এ নতুন visit method লাগে।',
      ],
    },
    benefit:
      'Visitor প্রতিটা operation-কে এক class-এ রাখে, আর element class-গুলোকে রাখে ছোট আর স্থির। element-এ হাত না দিয়েই নতুন operation যোগ করা যায়, আর double dispatch নিশ্চিত করে যে প্রতিটা element নিজের type-এর জন্য বানানো method-টাই পায়।',
    whenToUse: [
      'এমন কয়েক type-এর object-এর ওপর অনেক রকম operation চালাতে হয়, যাদের type খুব একটা বদলায় না (কার্টের জিনিস, ডকুমেন্ট বা syntax tree-র node, ফাইল আর ফোল্ডার)।',
      'আপনি চান অসম্পর্কিত operation-গুলো (VAT, ডিসকাউন্ট, রিপোর্ট, export) element class-গুলোর বাইরে থাকুক, অথবা ওই class-গুলো আপনি এডিটই করতে পারেন না।',
      'নতুন operation প্রায়ই আসে, নতুন element type কালেভদ্রে। (নতুন type যদি প্রায়ই আসে, প্রতিটা visitor এডিট করতে হবে; তখন সাধারণ polymorphism বেশি মানায়।)',
    ],
  },
}
