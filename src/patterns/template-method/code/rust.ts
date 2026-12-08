import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.
// Rust: no classes or inheritance. The AbstractClass becomes a trait: prepare() and the shared steps are
// default methods, brew() and add_extras() are required methods, and the hook is a default method a drink
// may override. A default trait method can't be made final, so prepare() is protected only by agreement.

const main = `
// {{abstractClass}}
trait HotDrink {
    // {{templateMethod}}
    fn prepare(&self) { // {{skeletonNoFinal}} // @step:prepare
        self.boil_water(); // @step:boil
        self.brew(); // {{subclassFills}} // @step:cha-brew,coffee-brew,abstract-brew
        self.pour_in_cup(); // @step:pour
        if self.wants_extras() { // {{hookAsks}} // @step:hook,cha-hook
            self.add_extras(); // @step:cha-extras,coffee-extras
        }
    }

    // {{sharedSteps}}
    fn boil_water(&self) { boil(filtered(WATER), 100); } // {{filterOnce}} // @step:boil
    fn pour_in_cup(&self) { pour(KETTLE, CUP); } // @step:pour

    // {{abstractSteps}}
    fn brew(&self); // @step:abstract-brew
    fn add_extras(&self);

    // {{hookDefault}}
    fn wants_extras(&self) -> bool { true }
}

// {{concreteClasses}}
struct Cha { rong: bool }

impl HotDrink for Cha {
    fn brew(&self) { steep("tea leaves", 4); } // @step:cha-brew
    fn add_extras(&self) { add("milk", "sugar"); } // @step:cha-extras
    fn wants_extras(&self) -> bool { !self.rong } // {{rongNoExtras}} // @step:cha-hook
}

struct Coffee;

impl HotDrink for Coffee {
    fn brew(&self) { stir("coffee powder"); } // @step:coffee-brew
    fn add_extras(&self) { add("milk", "sugar"); } // @step:coffee-extras
}

// {{client}}
fn serve_order(drink: &dyn HotDrink) {
    drink.prepare(); // {{sameCall}} // @step:order-cha,order-coffee,order-rong
}

serve_order(&Coffee); // {{rahimCoffee}} // @step:order-coffee
serve_order(&Cha { rong: false }); // @step:order-cha
serve_order(&Cha { rong: true }); // {{mituRong}} // @step:order-rong
`

const without = `
// {{withoutIntro}}
fn make_cha(rong: bool) {
    boil(WATER, 100); // {{fixHere}} // @step:l1-boil-cha,l1-fix
    steep("tea leaves", 4); // @step:l1-brew-cha
    pour(KETTLE, CUP); // @step:l1-pour-cha
    if !rong { add("milk", "sugar"); } // {{patchRong}} // @step:l1-extras-cha
}

// {{copyPaste}}
fn make_coffee() {
    boil(WATER, 100); // {{fixAgain}} // @step:l1-boil-coffee,l1-fix
    stir("coffee powder"); // {{orderByHand}} // @step:l1-brew-coffee
    pour(KETTLE, CUP); // @step:l1-pour-coffee
    add("milk", "sugar"); // @step:l1-extras-coffee
}

make_coffee(); // {{eachOrder}} // @step:l1-order-coffee
make_cha(false); // @step:l1-order-cha
make_cha(true); // @step:l1-order-rong
// {{withoutNext}}
`

const withPattern = `
// {{withAdd}}
struct LemonCha; // {{newClass}} // @step:build-extends

impl HotDrink for LemonCha { // @step:build-extends
    fn brew(&self) { steep("tea leaves", 2); } // {{lightBrew}} // @step:build-override,w-brew
    fn add_extras(&self) { add("lemon", "sugar"); } // {{lemonExtras}} // @step:build-override,w-extras
}

// {{oldUnchanged}}
trait HotDrink { // @step:build-same
    fn prepare(&self) { // @step:w-prepare
        self.boil_water(); // @step:w-boil
        self.brew(); // @step:w-brew
        self.pour_in_cup(); // @step:w-pour
        if self.wants_extras() { // {{defaultHook}} // @step:w-hook
            self.add_extras(); // @step:w-extras
        }
    }
    // {{restSame}}
}
impl HotDrink for Cha { /* … */ } // {{othersSame}} // @step:build-same
impl HotDrink for Coffee { /* … */ } // @step:build-same

serve_order(&LemonCha); // {{taniaLemon}} // @step:w-order
// {{withZero}}
`

export const rust: CodeSet = {
  main: { filename: 'hot_drink.rs', source: main },
  without: { filename: 'stall_without_template.rs', source: without },
  with: { filename: 'lemon_cha.rs', source: withPattern },
}
