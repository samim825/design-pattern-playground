import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.

const main = `
// {{abstractClass}}
abstract class HotDrink {
    // {{templateMethod}}
    public final void prepare() { // {{skeletonFinal}} // @step:prepare
        boilWater(); // @step:boil
        brew(); // {{subclassFills}} // @step:cha-brew,coffee-brew,abstract-brew
        pourInCup(); // @step:pour
        if (wantsExtras()) addExtras(); // {{hookAsks}} // @step:hook,cha-hook,cha-extras,coffee-extras
    }

    // {{sharedSteps}}
    private void boilWater() { boil(filtered(water), 100); } // {{filterOnce}} // @step:boil
    private void pourInCup() { pour(kettle, cup); } // @step:pour

    // {{abstractSteps}}
    protected abstract void brew(); // @step:abstract-brew
    protected abstract void addExtras();

    // {{hookDefault}}
    protected boolean wantsExtras() { return true; }
}

// {{concreteClasses}}
class Cha extends HotDrink {
    private final boolean rong;
    Cha() { this(false); }
    Cha(boolean rong) { this.rong = rong; }

    @Override protected void brew() { steep("tea leaves", 4); } // @step:cha-brew
    @Override protected void addExtras() { add("milk", "sugar"); } // @step:cha-extras
    @Override protected boolean wantsExtras() { return !rong; } // {{rongNoExtras}} // @step:cha-hook
}

class Coffee extends HotDrink {
    @Override protected void brew() { stir("coffee powder"); } // @step:coffee-brew
    @Override protected void addExtras() { add("milk", "sugar"); } // @step:coffee-extras
}

// {{client}}
static void serveOrder(HotDrink drink) {
    drink.prepare(); // {{sameCall}} // @step:order-cha,order-coffee,order-rong
}

serveOrder(new Coffee()); // {{rahimCoffee}} // @step:order-coffee
serveOrder(new Cha()); // @step:order-cha
serveOrder(new Cha(true)); // {{mituRong}} // @step:order-rong
`

const without = `
// {{withoutIntro}}
class Stall {
    void makeCha(boolean rong) {
        boil(water, 100); // {{fixHere}} // @step:l1-boil-cha,l1-fix
        steep("tea leaves", 4); // @step:l1-brew-cha
        pour(kettle, cup); // @step:l1-pour-cha
        if (!rong) add("milk", "sugar"); // {{patchRong}} // @step:l1-extras-cha
    }

    // {{copyPaste}}
    void makeCoffee() {
        boil(water, 100); // {{fixAgain}} // @step:l1-boil-coffee,l1-fix
        stir("coffee powder"); // {{orderByHand}} // @step:l1-brew-coffee
        pour(kettle, cup); // @step:l1-pour-coffee
        add("milk", "sugar"); // @step:l1-extras-coffee
    }
}

stall.makeCoffee(); // {{eachOrder}} // @step:l1-order-coffee
stall.makeCha(false); // @step:l1-order-cha
stall.makeCha(true); // @step:l1-order-rong
// {{withoutNext}}
`

const withPattern = `
// {{withAdd}}
class LemonCha extends HotDrink { // {{newClass}} // @step:build-extends
    @Override protected void brew() { steep("tea leaves", 2); } // {{lightBrew}} // @step:build-override,w-brew
    @Override protected void addExtras() { add("lemon", "sugar"); } // {{lemonExtras}} // @step:build-override,w-extras
}

// {{oldUnchanged}}
abstract class HotDrink { // @step:build-same
    public final void prepare() { // @step:w-prepare
        boilWater(); // @step:w-boil
        brew(); // @step:w-brew
        pourInCup(); // @step:w-pour
        if (wantsExtras()) addExtras(); // {{defaultHook}} // @step:w-hook,w-extras
    }
    // {{restSame}}
}
class Cha extends HotDrink { /* … */ } // {{othersSame}} // @step:build-same
class Coffee extends HotDrink { /* … */ } // @step:build-same

serveOrder(new LemonCha()); // {{taniaLemon}} // @step:w-order
// {{withZero}}
`

export const java: CodeSet = {
  main: { filename: 'HotDrink.java', source: main },
  without: { filename: 'StallWithoutTemplate.java', source: without },
  with: { filename: 'LemonCha.java', source: withPattern },
}
