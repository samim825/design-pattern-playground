import type { CodeSet } from '@/types/pattern'

/*
 * Conventions (see CLAUDE.md):
 *   // {{key}}        → translated comment from content.<lang>.ts → codeComments[key]
 *   // @step:a,b      → this line lights up while visual step a or b runs (stripped on display)
 * boil(), filtered(), steep(), stir(), pour() and add() are left undeclared to keep the snippets small.
 * TypeScript has no `final`, so prepare() is protected only by agreement.
 */

const main = `
// {{abstractClass}}
abstract class HotDrink {
  // {{templateMethod}}
  prepare(): void { // {{skeletonNoFinal}} // @step:prepare
    this.boilWater(); // @step:boil
    this.brew(); // {{subclassFills}} // @step:cha-brew,coffee-brew,abstract-brew
    this.pourInCup(); // @step:pour
    if (this.wantsExtras()) this.addExtras(); // {{hookAsks}} // @step:hook,cha-hook,cha-extras,coffee-extras
  }

  // {{sharedSteps}}
  private boilWater(): void { boil(filtered(water), 100); } // {{filterOnce}} // @step:boil
  private pourInCup(): void { pour(kettle, cup); } // @step:pour

  // {{abstractSteps}}
  protected abstract brew(): void; // @step:abstract-brew
  protected abstract addExtras(): void;

  // {{hookDefault}}
  protected wantsExtras(): boolean { return true; }
}

// {{concreteClasses}}
class Cha extends HotDrink {
  constructor(private readonly rong = false) { super(); }

  protected brew(): void { steep('tea leaves', 4); } // @step:cha-brew
  protected addExtras(): void { add('milk', 'sugar'); } // @step:cha-extras
  protected wantsExtras(): boolean { return !this.rong; } // {{rongNoExtras}} // @step:cha-hook
}

class Coffee extends HotDrink {
  protected brew(): void { stir('coffee powder'); } // @step:coffee-brew
  protected addExtras(): void { add('milk', 'sugar'); } // @step:coffee-extras
}

// {{client}}
function serveOrder(drink: HotDrink): void {
  drink.prepare(); // {{sameCall}} // @step:order-cha,order-coffee,order-rong
}

serveOrder(new Coffee()); // {{rahimCoffee}} // @step:order-coffee
serveOrder(new Cha()); // @step:order-cha
serveOrder(new Cha(true)); // {{mituRong}} // @step:order-rong
`

const without = `
// {{withoutIntro}}
function makeCha(rong = false): void {
  boil(water, 100); // {{fixHere}} // @step:l1-boil-cha,l1-fix
  steep('tea leaves', 4); // @step:l1-brew-cha
  pour(kettle, cup); // @step:l1-pour-cha
  if (!rong) add('milk', 'sugar'); // {{patchRong}} // @step:l1-extras-cha
}

// {{copyPaste}}
function makeCoffee(): void {
  boil(water, 100); // {{fixAgain}} // @step:l1-boil-coffee,l1-fix
  stir('coffee powder'); // {{orderByHand}} // @step:l1-brew-coffee
  pour(kettle, cup); // @step:l1-pour-coffee
  add('milk', 'sugar'); // @step:l1-extras-coffee
}

makeCoffee(); // {{eachOrder}} // @step:l1-order-coffee
makeCha(); // @step:l1-order-cha
makeCha(true); // @step:l1-order-rong
// {{withoutNext}}
`

const withPattern = `
// {{withAdd}}
class LemonCha extends HotDrink { // {{newClass}} // @step:build-extends
  protected brew(): void { steep('tea leaves', 2); } // {{lightBrew}} // @step:build-override,w-brew
  protected addExtras(): void { add('lemon', 'sugar'); } // {{lemonExtras}} // @step:build-override,w-extras
}

// {{oldUnchanged}}
abstract class HotDrink { // @step:build-same
  prepare(): void { // @step:w-prepare
    this.boilWater(); // @step:w-boil
    this.brew(); // @step:w-brew
    this.pourInCup(); // @step:w-pour
    if (this.wantsExtras()) this.addExtras(); // {{defaultHook}} // @step:w-hook,w-extras
  }
  // {{restSame}}
}
class Cha extends HotDrink { /* … */ } // {{othersSame}} // @step:build-same
class Coffee extends HotDrink { /* … */ } // @step:build-same

serveOrder(new LemonCha()); // {{taniaLemon}} // @step:w-order
// {{withZero}}
`

export const ts: CodeSet = {
  main: { filename: 'hot-drink.ts', source: main },
  without: { filename: 'stall-without-template.ts', source: without },
  with: { filename: 'lemon-cha.ts', source: withPattern },
}
