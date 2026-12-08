import type { PatternContent } from '@/types/pattern'

export const en = {
  title: 'Visitor',
  tagline: 'Send the rule to the items: a VatVisitor walks through the cart, and each item calls back the visit method for its own type.',
  intent:
    'Move an operation that runs over many kinds of objects out of their classes and into a separate visitor. Each element only accepts a visitor and calls back the visit method for its own type (double dispatch), so a new operation is one new visitor class, with no edits to the elements.',

  scenario: {
    title: 'Eid shopping at Shapla Superstore, Mirpur 10',
    paragraphs: [
      'Two days before Eid, Shapla Superstore in Mirpur 10 is packed, and Karim is at the till. Nusrat’s cart has chinigura rice (৳600), a panjabi for her brother (৳2,000) and a rice cooker (৳3,000). Behind her, Rahim has a saree, a ceiling fan and dates, and Mitu has lachcha semai, a three-piece and a phone charger.',
      'Every item needs VAT, and the rate depends on its type: food 5%, clothing 10%, electronics 15%. Then the owner announces an Eid discount: 10% off clothing, 5% off electronics, nothing off food. Each of these is a new operation that has to run over every item in the cart, and the VAT inspector is watching the receipts.',
      'If every operation lives inside the item classes, each new rule means opening Food, Clothing and Electronics again, and one class that is missed breaks the till. The Visitor pattern puts each operation in its own class, a visitor, that travels through the cart. An item only knows how to accept a visitor, and calls back the visit method meant for its own type.',
    ],
    problem:
      'When many operations must run over a fixed set of object types, putting each operation inside the classes means editing every class for every new operation. The rules of one operation end up scattered across classes, and a class that gets missed breaks at runtime.',
  },

  visual: {
    // Game HUD
    levelsLabel: 'Game levels',
    levelLabel: 'Level {{n}}',
    level1Title: 'The rules inside the items',
    level2Title: 'A VatVisitor visits each item',
    level3Title: 'A new visitor: Eid discount',
    level1Goal:
      'No pattern yet: each item class works out its own VAT in vat(). A new rule arrives each turn; decide where to write it by hand, then watch Karim ring up the cart.',
    level2Goal:
      'Now the items only have accept(v), and all the VAT rules live in one VatVisitor. Make the pattern-level choice, then watch the visitor travel through the cart.',
    level3Goal:
      'The Eid sale starts: 10% off clothing, 5% off electronics, nothing off food. Build EidDiscountVisitor by answering two questions, then ring up three carts.',
    locked: 'Locked',
    earned: 'Takings from correct receipts',
    restart: 'Restart game',
    turnOf: 'Cart {{n}}/{{total}}',

    // The story
    tillTitle: 'Karim at the till',
    tillWho: 'Scans the cart and makes one call. He never works out a rate himself.',
    cartLine: '{{who}} · {{count}} items · {{sub}}',
    whoNusrat: 'Nusrat',
    whoRahim: 'Rahim',
    whoMitu: 'Mitu',
    itemRice: 'chinigura rice 5 kg',
    itemPanjabi: 'panjabi',
    itemCooker: 'rice cooker',
    itemSaree: 'saree',
    itemFan: 'ceiling fan',
    itemDates: 'dates 1 kg',
    itemSemai: 'lachcha semai',
    itemThreePiece: 'three-piece',
    itemCharger: 'phone charger',
    receiptLabel: 'Receipt',
    receiptVat: 'VAT',
    receiptOff: 'Eid discount',
    receiptPay: 'To pay',
    receiptWaiting: 'waiting',
    receiptSkipped: 'skipped',
    receiptCrash: 'crash',
    rateVat: '{{rate}} VAT',
    rateOff: '{{rate}} off',
    rateNone: 'no discount',
    rateFlat: '10% for every item',
    ruleUnder500: '৳0 if under ৳500',
    noDiscount: '✗ not written',
    neverCalled: '✗ never called',
    editedTag: 'edited',
    copiedTag: 'copied',
    newTag: 'new',
    notBuilt: 'not built yet',
    implementsLine: 'implements CartVisitor',
    totalField: 'total',
    vatSameChip: 'VatVisitor: unchanged',
    itemsLabel: 'The items (ConcreteElements)',
    itemsLabelL1: 'The item classes',
    scatterChip: 'VAT rules spread over 3 classes',
    skipRuleChip: 'skips every item under ৳500',
    cartLoopFor: 'for each item:',
    itemNo: 'item {{n}}',
    acceptSkipped: '✗ accept() skipped',
    crashBubble: '💥 TypeError: item.discount is not a function',
    happyVat: '😊 “Right VAT on every item. Eid Mubarak!”',
    happyDisc: '😊 “The Eid discount is right. Thank you!”',
    reactFlat: '🧐 VAT inspector: “Rice at 10% and a rice cooker at 10%? Those rates are wrong!”',
    reactCrash: '😤 Rahim: “The till froze! Where is my Eid discount?”',
    reactSkip: '🧐 VAT inspector: “A charger is electronics: 15% VAT, not free!”',
    reactDirect: '🧐 VAT inspector: “A panjabi and a rice cooker at the food rate?”',
    reactCloth: '🧐 VAT inspector: “A ceiling fan taxed like a saree?”',
    reactIgnored: '😕 Mitu: “Semai is VAT-free now. Why is there VAT on it?”',

    // Roles and nodes
    clientRole: 'Client',
    noPatternRole: 'No pattern',
    structureRole: 'ObjectStructure',
    elementRole: 'ConcreteElement',
    visitorRole: 'ConcreteVisitor',

    // Situations
    situationLabel: 'At the till',
    'sit1-1':
      'New VAT rules: food 5%, clothing 10%, electronics 15%. There is no VAT code yet, and Nusrat is first in the queue.',
    'sit1-2':
      'The owner announces the Eid discount: 10% off clothing, 5% off electronics, nothing off food. A new eidSale() asks each item for its discount(). Rahim is next.',
    'sit1-3':
      'A new (made-up) rule: food under ৳500 is VAT-free. Mitu has lachcha semai for ৳200, and a ৳400 phone charger.',
    'sit2-1':
      'The shop’s code now has a VatVisitor with one visit method per item type. Nusrat comes back with the same cart. How does the cart hand the visitor to each item?',
    'sit2-2':
      'Sumon wrote Electronics in a hurry, copying Clothing. Rahim’s cart has a ceiling fan.',
    'sit2-3':
      'The ৳500 rule comes to the new code: food under ৳500 is VAT-free. Mitu buys her semai again.',
    'sit3-1': 'The Eid sale is on. Nusrat rings up her cart with the new visitor.',
    'sit3-2': 'Rahim’s saree and fan get the Eid discount; his dates don’t.',
    'sit3-3': 'Mitu’s three-piece and charger: how much does the new visitor take off?',

    // Questions and choices
    yourChoice: 'Your choice',
    'ask1-1': 'Where does the VAT code go?',
    'ask1-2': 'Which classes get a discount() method?',
    'ask1-3': 'Where does the ৳500 rule go?',
    'ask2-1': 'What does Cart.checkout(v) call for each item?',
    'ask2-2': 'What goes inside Electronics.accept(v)?',
    'ask2-3': 'Where does the ৳500 rule go now?',
    optVatEach: 'A vat() in each class: Food 5%, Clothing 10%, Electronics 15%',
    optVatFlat: 'One shared vat() for every item: price × 10%',
    optDiscAll: 'All 3 classes (Food’s discount() returns 0)',
    optDiscTwo: 'Only Clothing and Electronics: food has no discount',
    optRuleFood: 'In Food.vat(): if the price is under ৳500, return 0',
    optRuleCheckout: 'In checkout(): skip vat() for anything under ৳500',
    optAccept: 'item.accept(v): the item knows its own type',
    optVisitDirect: 'v.visitFood(item): the visitor will sort it out',
    optVisitElec: 'v.visitElectronics(this)',
    optVisitCloth: 'v.visitClothing(this), as copied from Clothing',
    optRuleVisitor: 'In VatVisitor.visitFood(): all VAT rules live there',
    optRuleElement: 'A new vat() method in the Food class',

    // Result
    resultOk: 'Correct receipt: {{who}} pays {{pay}}.',
    resultFlat: 'Wrong VAT: one rate can’t fit three item types!',
    resultCrash: 'The till crashed: Food has no discount()!',
    resultSkip: 'Wrong VAT: the charger slipped through untaxed!',
    resultDirect: 'Wrong VAT: every item was taxed as food!',
    resultCloth: 'Wrong VAT: the fan was taxed as clothing!',
    resultIgnored: 'Wrong VAT: Food.vat() was never called!',

    // Builder (level 3)
    builderTitle: 'Build EidDiscountVisitor',
    builderStep1: 'Step 1 · What is EidDiscountVisitor?',
    builderStep2: 'Step 2 · What else changes?',
    q1: 'The Eid discount is a new operation over every item in the cart. What is EidDiscountVisitor?',
    q1Visitor: 'A new class that implements CartVisitor',
    q1Methods: 'A discount() method added to every item class',
    q1IfVat: 'An if (eid) branch inside VatVisitor',
    q2: 'EidDiscountVisitor writes visitFood(), visitClothing() and visitElectronics(). What else must change?',
    q2None: 'Nothing: every item’s accept(v) already calls back any visitor',
    q2Accept: 'Each item gets a second method, acceptDiscount()',
    q2Cart: 'Cart.checkout() gets an if for the discount',
    editsLine: 'EidDiscountVisitor: 1 new class, 3 visit methods',
    oldCodeLine: 'Old code edited: 0 lines (Food, Clothing, Electronics, Cart, VatVisitor)',
    serveIt: 'Start the Eid sale',

    // Turn
    playButton: 'Play',
    nextTurn: 'Next cart',
    finishLevel: 'Finish level',
    tryAgain: 'Try again',

    // Level end
    levelDone: 'Level {{n}} complete!',
    nextLevel: 'Next level',
    replayLevel: 'Play this level again',
    playAgain: 'Play again from level 1',
    l1Teaser:
      'Every receipt came out right, but each new rule meant opening the item classes again: vat() in 3 classes, discount() in 3 classes. Next, the owner wants a loyalty-points rule. Edit all 3 classes again?',
    l2Summary:
      'The items wrote one line each, accept(v), and never changed again. The cart didn’t check any types, each item called back the visit method for its own type, and the new ৳500 rule went into one place: VatVisitor.visitFood().',
    recapTitle: 'What you learned',
    recap1:
      'Without the pattern, every operation (VAT, discount…) lives inside the item classes: each new operation edits every class, its rules are scattered, and one missed class crashes the till.',
    recap2:
      'Visitor: each element (Food, Clothing, Electronics) has one accept(v) that calls back v.visitFood(this), v.visitClothing(this)… That double dispatch picks the right method for the item’s real type, and the cart never checks types.',
    recap3:
      'A new operation (EidDiscountVisitor) is one new class with 0 lines of old code edited. The trade-off: a new item type (say, Medicine) would need a new visit method in every visitor. Visitor fits when the types stay put and operations keep coming.',

    whatsHappening: "What's happening",
    note: 'Shapla Superstore, the prices and the VAT and discount rates are made up for this example.',
  },

  steps: {
    // Level 1: no pattern
    tutorial:
      'No pattern yet: the VAT code has to live inside the item classes. The right answer is already picked: a vat() in each class, each with its own rate. Press Play and watch Karim ring up Nusrat’s cart.',
    'idle1-1': 'The three item types have three different VAT rates. Where does the VAT code go?',
    'idle1-2': 'eidSale() calls discount() on every item. Which classes do you edit?',
    'idle1-3': 'Food under ৳500 is now VAT-free. Where do you write that rule?',
    picked1: 'You picked: {{choice}}. Press Play and watch the till.',
    'l1-order-vat':
      'Karim scans {{who}}’s cart and calls checkout(). There is no VAT class: checkout() asks each item for its own vat().',
    'l1-order-disc':
      'Karim runs eidSale() on {{who}}’s cart. It asks each item for its own discount(), so every item class needs one.',
    'l1-call-vat': '{{item}} is a {{cls}}, so {{cls}}.vat() runs: {{rate}} of {{price}} is {{amount}}. This type’s VAT rule lives inside this class.',
    'l1-call-flat-ok': 'The shared vat() charges 10% on everything. For the {{item}} that happens to be right: {{amount}}.',
    'l1-call-flat-bad':
      'The shared vat() charges 10% of {{price}}: {{amount}}. But {{item}} is a {{cls}}, and its VAT should be {{right}}.',
    'l1-call-disc': '{{cls}}.discount() runs: {{rate}} off {{price}} is {{amount}}. You added this method to {{cls}} by hand.',
    'l1-call-disc-food': 'Food.discount() returns {{amount}}. Food gets no discount, but it still needed a new method, just so eidSale() doesn’t break.',
    'l1-crash': 'eidSale() calls {{item}}.discount(), but Food never got one. TypeError: the till freezes in the middle of the cart.',
    'l1-call-rule': 'Food.vat() checks the new rule: {{item}} costs {{price}}, under ৳500, so the VAT is {{amount}}. You edited Food again.',
    'l1-call-skip-ok': 'checkout() skips the {{item}}: it costs under ৳500. Right for food, but only by luck: checkout() never looked at the type.',
    'l1-call-skip-bad':
      'checkout() skips the {{item}} too: it costs under ৳500. But it is a {{cls}}, and its VAT should be {{right}}. The rule landed where the type is unknown.',
    'l1-add': '{{amount}} goes onto the receipt. Running total: {{total}}.',
    'total-vat': 'Receipt done: VAT {{total}}, and {{who}} pays {{pay}}.',
    'total-disc': 'Receipt done: Eid discount {{total}}, and {{who}} pays {{pay}}.',
    'react-flat': 'The VAT inspector checks the receipt: rice overtaxed, the rice cooker undertaxed. One rate can’t fit three types.',
    'react-crash': 'The till froze half-way through Rahim’s cart. One class without discount() and the whole operation fails.',
    'react-skip': 'The VAT inspector spots the charger: electronics at ৳0 VAT. The rule was written in a place that doesn’t know the type.',
    'l1-ok-1': 'Correct receipt: {{coins}}! But adding VAT meant writing a vat() method into all 3 item classes.',
    'l1-ok-2': 'Correct receipt: {{coins}}! And a second operation meant opening all 3 classes again, even Food, which gives no discount.',
    'l1-ok-3':
      'Correct receipt: {{coins}}! Food was edited yet again. The VAT rules now sit in three different classes; nobody sees all of them in one place.',
    'l1-fail-vatFlat':
      '😵 Each item type has its own rate, so one shared vat() can’t be right. Without a pattern, each class must carry its own VAT code.',
    'l1-fail-discTwo':
      '😵 eidSale() calls discount() on every item, so every class needs one, even Food. A new operation means editing every class, with none missed.',
    'l1-fail-ruleCheckout':
      '😵 checkout() doesn’t know an item’s type, so “under ৳500” caught the charger too. The rule is about food, so it belongs where the type is known: Food.vat().',
    'level1-done':
      'Level complete! Every receipt came out right, but VAT and the discount live inside the item classes, and each new rule meant editing them again.',

    // Level 2: Visitor
    'idle2-1': 'The VAT rules now live in VatVisitor. What does Cart.checkout(v) call for each item?',
    'idle2-2': 'Electronics.accept(v) must call back one visit method. Which one?',
    'idle2-3': 'Food under ৳500 is VAT-free. Where does the rule go now?',
    picked2: 'You picked: {{choice}}. Press Play and watch the visitor travel through the cart.',
    order:
      'Karim calls cart.checkout(new VatVisitor()). All the VAT rules travel into the cart as one object: the visitor.',
    loop: 'Cart.checkout() loops over the items and calls item.accept(v) on each. It never asks what type an item is.',
    'loop-direct': 'This Cart skips accept() and calls v.visitFood(item) for every item. The cart can’t know the real type, so it guesses.',
    accept:
      'The visitor reaches the {{item}}: {{cls}}.accept(v) runs. The item knows its own type, so it calls back v.{{method}}(this). That is double dispatch.',
    'accept-wrong':
      'Electronics.accept(v) was copied from Clothing: it calls v.visitClothing(this). The {{item}} is sent to the wrong visit method.',
    'accept-skipped': 'The {{item}} is never asked: accept() is skipped, so its real type ({{cls}}) never reaches the visitor.',
    visit: 'VatVisitor.{{method}}() works out the VAT: {{rate}} of {{price}} is {{amount}}. Total so far: {{total}}.',
    'visit-bad':
      'VatVisitor.{{method}}() charges {{rate}}: {{amount}}. But the {{item}} is a {{cls}}; its VAT should be {{right}}. Total so far: {{total}}.',
    'visit-rule':
      'visitFood() checks the new rule: the {{item}} costs {{price}}, under ৳500, so the VAT is {{amount}}. The rule lives in the visitor; Food wasn’t touched.',
    'visit-ignored':
      'Food now has a vat() method, but nobody calls it: VAT is worked out in VatVisitor.visitFood(), which still charges 5%: {{amount}}.',
    total: 'The visitor collected the total along the way. Karim reads vat.total: VAT {{total}}, and {{who}} pays {{pay}}.',
    'react-direct': 'The VAT inspector frowns: the panjabi and the rice cooker were taxed as food. The cart guessed the type and guessed wrong.',
    'react-cloth': 'The VAT inspector frowns: the ceiling fan was taxed at the clothing rate. The item called back the wrong visit method.',
    'react-ignored': 'Mitu frowns at the VAT on her semai. The new rule went into Food.vat(), which nothing calls any more.',
    'l2-ok-1': 'Correct receipt: {{coins}}! The cart called accept() and never checked a type; each item picked its own visit method.',
    'l2-ok-2': 'Correct receipt: {{coins}}! Electronics.accept() calls visitElectronics(this), so the fan got the electronics rate.',
    'l2-ok-3': 'Correct receipt: {{coins}}! The new rule went into VatVisitor.visitFood(): one place, and Food stayed untouched.',
    'l2-fail-visitDirect':
      '😵 The cart only knows it holds CartItems, not their real types. item.accept(v) lets each item call back the right visit method itself.',
    'l2-fail-visitCloth':
      '😵 accept() is the item’s one job: call back the visit method for its own type. Electronics must call visitElectronics(this).',
    'l2-fail-ruleElement':
      '😵 With a Visitor, the items hold no VAT code: checkout runs VatVisitor, not Food.vat(). A VAT rule goes into the VatVisitor, in visitFood().',
    'level2-done':
      'Level complete! The items only accept a visitor, the cart never checks a type, and every VAT rule lives in one class: VatVisitor.',

    // Level 3: a new visitor
    'build-q1': 'The Eid sale is a new operation over the whole cart. First: what is EidDiscountVisitor?',
    'wrong-q1-methods':
      'That is level 1 again: a discount() in Food, Clothing and Electronics, three old classes edited for one new operation.',
    'wrong-q1-ifVat':
      'VatVisitor is about VAT. Mixing an Eid branch into it makes one class do two jobs, and the VAT total would carry the discount too.',
    'build-q2':
      'Right: EidDiscountVisitor implements CartVisitor and writes visitFood(), visitClothing() and visitElectronics(). Now: what else must change?',
    'wrong-q2-accept':
      'accept(v) takes any CartVisitor, so the items already know how to receive this one. A second accept method per item would edit every class again.',
    'wrong-q2-cart':
      'Cart.checkout(v) already sends any visitor to every item. An if in it would mean editing the cart for every new operation.',
    'build-ready':
      'Done: EidDiscountVisitor is 1 new class with 3 visit methods. Food, Clothing, Electronics, Cart and VatVisitor: 0 lines edited. Press “Start the Eid sale”.',
    'build-done': 'EidDiscountVisitor is built. Press Play: it travels through Nusrat’s cart the same way VatVisitor does.',
    'idle3-1': 'Nusrat’s cart, with the new visitor. Press Play.',
    'idle3-2': 'Rahim’s cart. Press Play.',
    'idle3-3': 'Mitu’s cart. Press Play.',
    'w-order': 'Karim calls cart.checkout(new EidDiscountVisitor()): the same checkout(), just a different visitor.',
    'w-visit': 'EidDiscountVisitor.{{method}}(): {{rate}} off {{price}} is {{amount}}. Discount so far: {{total}}.',
    'w-visit-none': 'EidDiscountVisitor.visitFood(): no Eid discount on food, so {{amount}}. Discount so far: {{total}}.',
    'l3-done-1': 'Correct receipt: {{coins}}! A brand-new operation ran through the old cart and the old items without a single edit.',
    'l3-done-2': 'Correct receipt: {{coins}}! The same accept(v) calls served VatVisitor before and EidDiscountVisitor now.',
    'l3-done-3':
      'Correct receipt: {{coins}}! Every discount rule is in one class. A loyalty-points rule tomorrow? One more visitor.',
    'level3-done':
      'You finished the game! Each operation lives in its own visitor, each item calls back the right visit method, and a new operation is one new class.',
  },

  codeComments: {
    elementIface: 'Element: every item can accept a visitor',
    visitorIface: 'Visitor: one visit method per item type',
    concreteElements: 'ConcreteElements: plain items, no VAT code',
    doubleDispatch: 'double dispatch: the item calls back the method for its own type',
    concreteVisitor: 'ConcreteVisitor: every VAT rule in one class',
    under500: 'food under ৳500 is VAT-free',
    objectStructure: 'ObjectStructure: the cart hands the visitor to every item',
    noTypeCheck: 'no type check here',
    client: 'Client: Karim at the till',
    nusratCart: 'Nusrat’s cart',
    oneCall: 'one call, the visitor goes to every item',
    vatTotal: '680 (৳30 + ৳200 + ৳450)',
    withoutIntro: 'No pattern: every operation lives inside every item class',
    everyClass: 'every class must write vat() and discount()',
    ruleInFood: 'the ৳500 rule: Food edited again',
    editedForEid: 'added for the Eid sale, just to return 0',
    editedAgain: 'Eid sale: this class edited too',
    askEach: 'each item works out its own VAT',
    newOperation: 'a new operation: a new method in every class',
    withoutNext: 'Loyalty points next? Edit all 3 classes again',
    withAdd: 'A new operation: one new visitor class',
    newVisitor: 'implements the same CartVisitor',
    noFoodOff: 'no Eid discount on food',
    oldUnchanged: 'Old code, shortened: not a line edited',
    sameAccept: 'the same accept() calls back any visitor',
    vatSame: 'unchanged',
    sameCheckout: 'the same checkout(), a new visitor',
    eidTotal: '350 (৳0 + ৳200 + ৳150)',
    withZero: 'Old code edited: 0 lines',
    tradeOff: 'Trade-off: a new item type needs a visit method in every visitor',
  },

  compare: {
    without: {
      title: 'The rules inside every item',
      points: [
        'Food, Clothing and Electronics each carry vat() and discount(): every operation is spread across every item class.',
        'Each new operation (an Eid discount, loyalty points) means editing every item class, even ones it barely affects, like Food.discount() returning 0.',
        'Miss one class and the operation breaks at the till; put a rule where the type is unknown and it hits the wrong items.',
        'The rules of one operation (all the VAT rates) are scattered over many classes, so nobody sees them in one place.',
      ],
    },
    with: {
      title: 'One visitor per operation',
      points: [
        'Each item has one tiny method, accept(v), that calls back the visit method for its own type: double dispatch.',
        'All the rules of an operation live in one ConcreteVisitor: VatVisitor holds every VAT rate, EidDiscountVisitor every discount.',
        'The cart (ObjectStructure) just hands the visitor to every item, without checking a single type.',
        'A new operation is one new visitor, 0 lines of old code edited. The trade-off: a new item type needs a new visit method in every visitor.',
      ],
    },
    benefit:
      'Visitor keeps each operation in one class and keeps the element classes small and stable. New operations are added without touching the elements, and double dispatch makes sure each element gets the method meant for its own type.',
    whenToUse: [
      'Many different operations must run over a set of object types that rarely changes (cart items, the nodes of a document or a syntax tree, files and folders).',
      'You want to keep unrelated operations (VAT, discounts, reports, exports) out of the element classes, or you can’t edit those classes at all.',
      'New operations come often, new element types rarely. (If new types come often, every visitor would need editing; plain polymorphism fits better then.)',
    ],
  },
} satisfies PatternContent

export type VisitorContent = typeof en
