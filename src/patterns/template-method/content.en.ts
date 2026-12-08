import type { PatternContent } from '@/types/pattern'

export const en = {
  title: 'Template Method',
  tagline: 'Write the recipe once: HotDrink.prepare() fixes the order of the steps, and each drink fills in only the steps that differ.',
  intent:
    'Define the skeleton of an algorithm in one method of a base class, and let subclasses redefine some of its steps without changing the order. Shared steps are written once, the steps that vary are abstract (or hooks with a default), and no subclass can reorder the skeleton.',

  scenario: {
    title: 'Karim mama’s cha stall by Dhanmondi Lake',
    paragraphs: [
      'Every evening Karim mama’s cha stall by Dhanmondi Lake is packed. Dudh cha is ৳15, rong cha ৳10, and this winter he opened a small coffee corner: coffee with milk for ৳40. Rana, the stall boy, takes the orders: Rahim wants a coffee, Mitu wants rong cha, Nusrat wants a coffee too.',
      'Cha and coffee are made almost the same way: boil the water, brew, pour it into the cup, add the extras. Only two steps really differ: what you brew (tea leaves or coffee powder) and what goes in at the end (milk and sugar, or later a squeeze of lemon). Boiling and pouring are the same for every drink.',
      'If every drink has its own full recipe, those shared steps are copied into each one. When the food inspector says the water must boil at 100°C, the fix has to be made in every copy, and the copies slowly drift apart. The Template Method pattern writes the order of the steps once, in HotDrink.prepare(), and lets each drink fill in only the steps that differ.',
    ],
    problem:
      'When several procedures run the same steps in the same order and differ in only a few of them, a full copy per variant duplicates the shared steps: a fix must be made in every copy, a copy with its steps in the wrong order goes unnoticed, and every new variant is one more full copy.',
  },

  visual: {
    // Game HUD
    levelsLabel: 'Game levels',
    levelLabel: 'Level {{n}}',
    level1Title: 'A full recipe per drink',
    level2Title: 'One skeleton: prepare()',
    level3Title: 'A new drink: lemon cha',
    level1Goal:
      'No pattern yet: makeCha() and makeCoffee() each spell out all four steps. A change arrives each turn; decide how to make it by hand, then watch Rana’s order being made.',
    level2Goal:
      'Now HotDrink.prepare() runs the steps in a fixed order, and Cha and Coffee fill in only brew() and addExtras(). Make the pattern-level choice, then watch the skeleton call down to the drink.',
    level3Goal:
      'Karim mama adds lemon cha (৳15): tea brewed light, then lemon and sugar, no milk. Build LemonCha by answering two questions, then serve three customers.',
    locked: 'Locked',
    earned: 'Takings for good cups',
    restart: 'Restart game',
    turnOf: 'Order {{n}}/{{total}}',

    // The story
    counterTitle: 'Rana at the counter',
    counterWho: 'Takes the order and calls the recipe. He never boils or brews himself.',
    orderLine: '{{who}}: {{drink}} · {{price}}',
    whoRahim: 'Rahim',
    whoNusrat: 'Nusrat',
    whoMitu: 'Mitu',
    whoTania: 'Tania',
    drinkCha: 'dudh cha',
    drinkRong: 'rong cha',
    drinkCoffee: 'coffee',
    drinkLemon: 'lemon cha',
    recipesTitle: 'makeCha() · makeCoffee()',
    rowBoil: 'boil water, {{temp}}',
    rowSteep: 'steep tea leaves',
    rowStir: 'stir in coffee',
    rowPour: 'pour into the cup',
    rowExtras: 'milk + sugar',
    rowExtrasIf: 'if not rong: milk + sugar',
    editedTag: 'edited',
    copiesChip: 'The same 4 steps, typed out in 2 copies',
    inUseTag: 'running',
    templateTag: 'template method',
    finalTag: 'final',
    sharedTag: 'shared, written once',
    subclassTag: '→ the drink writes it',
    hookNote: 'only if wantsExtras()',
    filterChip: '+ filter',
    filterHereChip: '+ filter (only here!)',
    notWritten: '✗ not written',
    chaBrew: '🍃 tea leaves, 4 min',
    coffeeBrew: '☕ coffee powder',
    lemonBrew: '🍃 tea leaves, 2 min',
    milkSugar: '🥛 milk + 🍬 sugar',
    lemonSugar: '🍋 lemon + 🍬 sugar',
    chaHook: 'false for rong cha',
    ownPrepareChip: '✗ own prepare()',
    currentTag: 'this order',
    newTag: 'new',
    notBuilt: 'not built yet',
    classesLabel: 'The drinks (ConcreteClasses)',
    kettleTemp: '🫖 {{temp}}°C',
    kettleIdle: '🫖 cold',
    waterFiltered: '🚰 filtered',
    waterTap: '🚱 tap water',
    cupLabel: 'In the cup',
    cupEmpty: 'empty',
    cupWater: 'plain hot water',
    cupWaterMilk: 'hot water with milk',
    cupRongCha: 'rong cha',
    cupDudhCha: 'dudh cha',
    cupBlackCoffee: 'black coffee',
    cupMilkCoffee: 'coffee with milk',
    cupLemon: 'lemon cha',
    extraMilk: '🥛 milk',
    extraSugar: '🍬 sugar',
    extraLemon: '🍋 lemon',
    noBrewBubble: '✗ Coffee has no brew()',
    brewTeaBubble: '🍃 tea leaves, 4 min',
    brewCoffeeBubble: '☕ coffee powder, stirred',
    brewLemonBubble: '🍃 light brew, 2 min',
    extrasBubble: '🥛 milk + 🍬 sugar',
    extrasLemonBubble: '🍋 lemon + 🍬 sugar',
    hookTrue: 'wantsExtras() → true',
    hookFalse: 'wantsExtras() → false',
    happyCoffee: '😋 “Strong and hot. Perfect, mama!”',
    happyRong: '😋 “Rong cha, just how I like it.”',
    happyLemon: '😋 “Fresh lemon cha, and so hot!”',
    reactLukewarm: '😖 Nusrat: “Lukewarm coffee? And the inspector is standing right here!”',
    reactPlain: '😕 Rahim: “This is hot water with milk. Where is the coffee?”',
    reactSweet: '😤 Mitu: “I said rong cha! No milk, no sugar!”',
    reactTap: '🤢 Nusrat: “This coffee tastes of the tap!”',

    // Roles and nodes
    clientRole: 'Client',
    noPatternRole: 'No pattern',
    abstractRole: 'AbstractClass',
    concreteRole: 'ConcreteClass',

    // Situations
    situationLabel: 'Order',
    'sit1-1':
      'The food inspector’s new rule: water must boil at 100°C, not 80°C. Both recipes boil their own water. Then Nusrat orders a coffee.',
    'sit1-2':
      'Karim mama’s nephew Sumon retypes makeCoffee() from memory: it is a separate copy, so it has its own order of steps. Rahim orders a coffee.',
    'sit1-3': 'Mitu wants rong cha: no milk, no sugar. But makeCha() always adds milk and sugar.',
    'sit2-1':
      'The stall now has HotDrink.prepare(), and Cha is already written. Now Coffee: Rahim orders the first coffee from the new class.',
    'sit2-2':
      'Karim mama buys a water filter: every drink must use filtered water from today. Nusrat orders a coffee.',
    'sit2-3': 'Mitu is back for her rong cha: no milk, no sugar. Cha has a hook for exactly this.',
    'sit3-1': 'The lemon cha corner is open. Tania orders the very first lemon cha.',
    'sit3-2': 'The inspector checks again: is the lemon cha water filtered and at 100°C? Rahim orders one.',
    'sit3-3': 'Mitu, a rong cha regular, tries lemon cha for a change.',

    // Questions and choices
    yourChoice: 'Your choice',
    'ask1-1': 'Where do you make the 100°C fix?',
    'ask1-2': 'In which order does Sumon’s makeCoffee() run?',
    'ask1-3': 'How does makeCha() make a rong cha?',
    'ask2-1': 'Which methods must Coffee write?',
    'ask2-2': 'Where does the filter go?',
    'ask2-3': 'How does Mitu’s cup skip the milk and sugar?',
    optFixBoth: 'In both copies: makeCha() and makeCoffee()',
    optFixCha: 'Only in makeCha(): the kettle code is there',
    optOrderRight: 'boil → stir in coffee → pour → milk + sugar',
    optOrderPourFirst: 'boil → pour → stir in coffee → milk + sugar',
    optRongIf: 'Add if (!rong) before the milk and sugar in makeCha()',
    optRongNothing: 'Nothing: makeCha() is fine as it is',
    optBrewExtras: 'brew() and addExtras(): only the steps that differ',
    optExtrasOnly: 'Only addExtras(): HotDrink does the rest',
    optFilterBase: 'Once, in HotDrink.boilWater()',
    optFilterCha: 'In Cha.brew(): that’s where the tea is made',
    optHookFalse: 'The hook: Cha.wantsExtras() returns false for rong',
    optOwnPrepare: 'Cha overrides prepare() and leaves out addExtras()',

    // Result
    resultOk: 'Served: {{coins}}! {{who}} is happy.',
    resultLukewarm: 'Lukewarm coffee: only one copy got the 100°C fix!',
    resultPlain: 'Hot water with milk: the coffee was never brewed into the cup!',
    resultSweet: 'Milk and sugar in a rong cha: Mitu sends it back!',
    resultTap: 'Tap-water coffee: the filter only reached Cha!',

    // Builder (level 3)
    builderTitle: 'Build LemonCha',
    builderStep1: 'Step 1 · What is LemonCha?',
    builderStep2: 'Step 2 · What does LemonCha write?',
    q1: 'Lemon cha is boiled, brewed, poured and finished like every other drink. What does LemonCha extend?',
    q1Base: 'HotDrink: it is one more hot drink',
    q1Copy: 'Nothing: copy makeCha() into makeLemonCha()',
    q1EditPrepare: 'Edit HotDrink.prepare(): add if (lemon) …',
    q2: 'LemonCha extends HotDrink. Which methods does it write?',
    q2BrewExtras: 'Only brew() and addExtras()',
    q2AllFour: 'All four steps, plus its own prepare()',
    q2ExtrasOnly: 'Only addExtras(): squeeze in the lemon',
    editsLine: 'LemonCha: 1 new class, 2 methods',
    oldCodeLine: 'Old code edited: 0 lines (HotDrink, Cha, Coffee)',
    serveIt: 'Open the lemon cha corner',

    // Turn
    playButton: 'Play',
    nextTurn: 'Next order',
    finishLevel: 'Finish level',
    tryAgain: 'Try again',

    // Level end
    levelDone: 'Level {{n}} complete!',
    nextLevel: 'Next level',
    replayLevel: 'Play this level again',
    playAgain: 'Play again from level 1',
    l1Teaser:
      'Every cup came out right, but only because you made each fix in the right copy and kept each copy in the right order. Next, Karim mama wants lemon cha. A third full copy of all four steps?',
    l2Summary:
      'The order of the steps lived in one place, HotDrink.prepare(). The filter rule was written once and reached every drink, Coffee wrote only the two steps that differ, and the wantsExtras() hook let rong cha skip a step without touching the order.',
    recapTitle: 'What you learned',
    recap1:
      'Without the pattern, each drink has its own full recipe: the shared steps are copied, a fix must be made in every copy, and a copy can quietly run its steps in the wrong order.',
    recap2:
      'Template Method: the AbstractClass (HotDrink) owns the skeleton, prepare(), which calls the steps in a fixed order. Shared steps are written once; each ConcreteClass fills in only the abstract steps, and a hook (wantsExtras()) lets it switch a step off.',
    recap3:
      'A new drink (LemonCha) is one new class with two methods. HotDrink, Cha and Coffee: 0 lines edited, and the 100°C filtered water came for free.',

    whatsHappening: "What's happening",
    note: 'Karim mama’s stall, the customers and the prices are made up for this example.',
  },

  steps: {
    // Level 1: no pattern
    tutorial:
      'No pattern yet: each drink has its own full recipe. The right answer is already picked: the 100°C fix goes into both copies. Press Play and watch Nusrat’s coffee being made.',
    'idle1-1': 'The 100°C rule is about boiling, and both recipes boil their own water. Where do you make the fix?',
    'idle1-2': 'makeCoffee() is being retyped by hand. Pick the order of its steps.',
    'idle1-3': 'makeCha() always adds milk and sugar. How does it make a rong cha?',
    picked1: 'You picked: {{choice}}. Press Play and watch the order being made.',
    'l1-order': 'Rana takes the order: {{who}} wants {{drink}}. He calls that drink’s own recipe.',
    'l1-boil': 'This copy boils the water to {{temp}}°C. The same line sits in the other copy too.',
    'l1-boil-cold':
      'makeCoffee() still boils to 80°C: the fix went into makeCha() only. Two copies of one step, and only one was fixed.',
    'l1-brew-cha': 'makeCha() steeps the tea leaves for 4 minutes.',
    'l1-brew-coffee': 'makeCoffee() stirs in the coffee powder.',
    'l1-brew-late':
      'Only now does makeCoffee() stir in the coffee, into an empty kettle. The cup already holds plain hot water.',
    'l1-pour': 'Pour into the cup: one more line that is written twice, once per recipe.',
    'l1-pour-early':
      'This copy pours before anything was brewed, so plain hot water goes into the cup. Nobody checks the order of a hand-typed copy.',
    'l1-extras': 'Milk and sugar go in. The cup is ready.',
    'l1-extras-skip': 'The new if (!rong) is true for Mitu, so makeCha() skips the milk and sugar.',
    'l1-extras-sweet': 'makeCha() has no way to leave anything out: milk and sugar go into Mitu’s rong cha.',
    serve: 'Rana hands the {{drink}} to {{who}}. Good cup!',
    'react-lukewarm': 'Nusrat sips: lukewarm. One copy got the fix, the other didn’t.',
    'react-plain': 'Rahim gets hot water with milk: the coffee never reached his cup.',
    'react-sweet': 'Mitu tastes milk and sugar and sends the cup back.',
    'react-tap': 'Nusrat tastes the tap in her coffee: its water never went through the filter.',
    'l1-ok-1': 'Good coffee: {{coins}}! But the same fix had to be made twice, once in each copy.',
    'l1-ok-2': 'Good coffee: {{coins}}! This time Sumon typed the order right. Nothing makes sure he always will.',
    'l1-ok-3':
      'Good rong cha: {{coins}}! But the if lives only in makeCha(). A black coffee would need the same if in makeCoffee().',
    'l1-fail-fixCha':
      '😵 The boil step is copied into both recipes, so a fix in one copy never reaches the other. Every shared step has to be fixed in every copy.',
    'l1-fail-orderPourFirst':
      '😵 Each copy keeps its own order of steps, and nothing checks it. Pour before brewing and the cup gets plain hot water.',
    'l1-fail-rongNothing':
      '😵 A recipe that always runs all four steps can’t make a rong cha. The copy needs a new if, written by hand.',
    'level1-done':
      'Level complete! Every cup came out right, but the shared steps live in two copies, and each fix and each order is kept right by hand.',

    // Level 2: Template Method
    'idle2-1': 'Coffee is the second HotDrink. Which methods must it write?',
    'idle2-2': 'Every drink must use filtered water from today. Where does the filter go?',
    'idle2-3': 'Mitu wants no milk and no sugar. How does prepare() skip that step?',
    picked2: 'You picked: {{choice}}. Press Play and watch prepare() call down to the drink.',
    order: 'Rana takes the order: {{who}} wants {{drink}}. He just calls drink.prepare(); he doesn’t know the recipe.',
    prepare:
      'HotDrink.prepare() starts: the template method. The order of the steps is written here, and only here: boil, brew, pour, extras.',
    boil: 'Step 1 runs in HotDrink itself: boilWater() is shared, so every drink boils to 100°C the same way.',
    'boil-filtered':
      'Step 1 runs in HotDrink: boilWater() filters the water and boils it to 100°C. Written once, used by every drink, including {{cls}}.',
    'boil-tap':
      'HotDrink.boilWater() has no filter: it went into Cha.brew(), and this is a {{cls}}. Coffee’s water comes straight from the tap.',
    'brew-cha': 'Step 2 is abstract: prepare() calls brew(), and Cha fills it in: tea leaves, 4 minutes.',
    'brew-coffee': 'Step 2 is abstract: prepare() calls brew(), and Coffee fills it in: coffee powder, stirred.',
    'brew-lemon': 'Step 2 is abstract: prepare() calls brew(), and the new LemonCha fills it in: a light 2-minute brew.',
    'brew-missing':
      'prepare() calls brew(), but Coffee never wrote it. Nothing gets brewed. (In Java or C# the compiler would refuse to build Coffee at all.)',
    pour: 'Step 3 is back in HotDrink: pourInCup() is shared. The brewed {{drink}} goes into the cup.',
    'pour-plain': 'pourInCup() pours what is in the kettle: plain hot water, because nothing was brewed.',
    'hook-default':
      '{{cls}} doesn’t override the hook, so HotDrink’s default wantsExtras() returns true: the extras step will run.',
    'hook-cha': 'prepare() asks the hook: Cha.wantsExtras() returns true for dudh cha.',
    'hook-rong':
      'prepare() asks the hook: Cha.wantsExtras() returns false for rong cha. The skeleton stays the same; one step is simply switched off.',
    'hook-ignored':
      'Cha tried to replace prepare(), but prepare() is final: no drink can override the skeleton. It runs as always and calls addExtras().',
    skip: 'The hook said no, so prepare() skips addExtras(). Same order, same code, one step left out.',
    'extras-cha': 'Step 4: prepare() calls addExtras(), and Cha adds milk and sugar.',
    'extras-coffee': 'Step 4: prepare() calls addExtras(), and Coffee adds milk and sugar.',
    'extras-lemon': 'Step 4: prepare() calls addExtras(), and LemonCha adds lemon and sugar. No milk.',
    'extras-sweet': 'prepare() calls addExtras() as it always does: milk and sugar go into Mitu’s rong cha.',
    'l2-ok-1': 'Good coffee: {{coins}}! Coffee wrote two methods; boiling, pouring and the order came from HotDrink.',
    'l2-ok-2': 'Good coffee: {{coins}}! The filter was written once, in HotDrink, and Coffee got it without a single edit.',
    'l2-ok-3': 'Good rong cha: {{coins}}! The hook switched off one step; prepare() itself never changed.',
    'l2-fail-extrasOnly':
      '😵 brew() is exactly the step that differs, so HotDrink leaves it abstract and every drink must write it. Coffee writes brew() and addExtras(); the rest comes from HotDrink.',
    'l2-fail-filterCha':
      '😵 Cha.brew() only runs for cha. A rule for every drink belongs in the shared step, HotDrink.boilWater(): written once, it reaches every drink.',
    'l2-fail-ownPrepare':
      '😵 The skeleton is not for drinks to replace: prepare() is final. To change one step for one order, the base class offers a hook, wantsExtras(), and Cha overrides it.',
    'level2-done':
      'Level complete! prepare() fixed the order once. Shared steps were written once, drinks wrote only what differs, and a hook switched a step off.',

    // Level 3: a new drink
    'build-q1': 'Karim mama wants lemon cha. First: what is LemonCha?',
    'wrong-q1-copyRecipe':
      'That is level 1 again: a third full copy of all four steps, and the 100°C and filter fixes typed in once more.',
    'wrong-q1-editPrepare':
      'prepare() is the shared skeleton for every drink. An if (lemon) inside it means editing old code for every new drink.',
    'build-q2':
      'Right: LemonCha extends HotDrink, so prepare(), boilWater() and pourInCup() come for free. Now: which methods does it write?',
    'wrong-q2-allFour':
      'boilWater() and pourInCup() are shared, and prepare() is final: LemonCha can’t and needn’t write them. It writes only the steps that differ.',
    'wrong-q2-extrasOnly':
      'brew() is abstract: every drink must say what it brews. Lemon cha needs a light brew so the lemon doesn’t turn bitter.',
    'build-ready':
      'Done: LemonCha is 1 new class with 2 methods. HotDrink, Cha and Coffee: 0 lines edited. Press “Open the lemon cha corner”.',
    'build-done': 'LemonCha is built. Press Play: Tania’s order goes through the same prepare().',
    'idle3-1': 'Tania wants the first lemon cha. Press Play.',
    'idle3-2': 'Rahim orders lemon cha while the inspector watches the kettle. Press Play.',
    'idle3-3': 'Mitu tries lemon cha. Press Play.',
    'l3-done-1': 'Good lemon cha: {{coins}}! LemonCha wrote two methods; prepare() ran exactly as for cha and coffee.',
    'l3-done-2':
      'Good lemon cha: {{coins}}! Filtered water at 100°C: LemonCha got the inspector’s rules from HotDrink without writing a line for them.',
    'l3-done-3':
      'Good lemon cha: {{coins}}! LemonCha didn’t override the hook, so the default kept the lemon in.',
    'level3-done':
      'You finished the game! The order of the steps lives in one template method, shared steps are written once, and a new drink is one class with only the steps that differ.',
  },

  codeComments: {
    abstractClass: 'AbstractClass: the recipe skeleton for every drink',
    templateMethod: 'The template method: the order of the steps lives only here',
    skeletonFinal: 'final: no drink can change the order',
    skeletonNonVirtual: 'not virtual: no drink can override it',
    skeletonNoFinal: 'no final here: by agreement, drinks never override it',
    skeletonFunc: 'a plain function: no drink can replace it',
    skeletonExt: 'not a protocol requirement: no drink can replace it',
    subclassFills: 'each drink fills in this step',
    hookAsks: 'the hook decides if this step runs',
    sharedSteps: 'Shared steps: written once, used by every drink',
    filterOnce: 'filter + 100°C: one place for every drink',
    abstractSteps: 'The steps that differ: every drink must write them',
    hookDefault: 'Hook: a default that a drink may override',
    concreteClasses: 'ConcreteClasses: only the steps that differ',
    rongNoExtras: 'rong cha: no milk, no sugar',
    client: 'Client: the counter only calls prepare()',
    sameCall: 'the same call for every drink',
    rahimCoffee: 'Rahim’s coffee',
    mituRong: 'Mitu’s rong cha',
    withoutIntro: 'No pattern: one full recipe per drink',
    fixHere: 'the 100°C fix here…',
    copyPaste: 'copied from makeCha(), then edited',
    fixAgain: '…and the same fix again here',
    orderByHand: 'the order is typed by hand in each copy',
    patchRong: 'rong cha: an if, only in this copy',
    eachOrder: 'each order calls its own copy',
    withoutNext: 'Lemon cha? A third copy of all 4 steps',
    withAdd: 'A new drink: one new class',
    newClass: 'one more HotDrink',
    lightBrew: 'a light brew, so the lemon isn’t bitter',
    lemonExtras: 'lemon and sugar, no milk',
    oldUnchanged: 'Old code: not a line edited',
    defaultHook: 'LemonCha keeps the default hook: true',
    restSame: 'boilWater(), pourInCup(): unchanged',
    othersSame: 'unchanged',
    taniaLemon: 'Tania’s lemon cha',
    withZero: 'Old code edited: 0 lines',
  },

  compare: {
    without: {
      title: 'A full recipe per drink',
      points: [
        'makeCha() and makeCoffee() each spell out all four steps: boil, brew, pour, extras.',
        'The shared steps (boiling, pouring) are copied, so a fix like the 100°C rule must be made in every copy, and a forgotten copy serves lukewarm coffee.',
        'Each copy keeps its own order of steps; nothing stops one copy from pouring before it brews.',
        'Every new drink (lemon cha) is one more full copy, and every variation (rong cha) is another if inside one copy.',
      ],
    },
    with: {
      title: 'One skeleton, drinks fill in the steps',
      points: [
        'HotDrink.prepare() is the template method: it calls the steps in a fixed order, and no drink can change it.',
        'Shared steps (boilWater(), pourInCup()) are written once; a new rule like the filter reaches every drink.',
        'Each drink writes only the abstract steps that differ: brew() and addExtras().',
        'A hook (wantsExtras()) lets a drink switch a step off, and a new drink is one new class with 0 lines of old code edited.',
      ],
    },
    benefit:
      'Template Method keeps the order of an algorithm and its shared steps in one place, and leaves only the steps that differ to the subclasses. Fixes are made once, no variant can run the steps in the wrong order, and new variants are small classes.',
    whenToUse: [
      'Several classes run the same steps in the same order and differ in only some of them (reports exported as PDF or CSV, payment flows, data import jobs, game turns).',
      'You want to fix the order of the steps and let subclasses change only certain steps, maybe with hooks for optional ones.',
      'The variants already share a lot of copied code. (If the steps differ completely, or must be swapped at runtime, Strategy fits better.)',
    ],
  },
} satisfies PatternContent

export type TemplateMethodContent = typeof en
