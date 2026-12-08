import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.
// C++: the Non-Virtual Interface idiom. prepare() is public and non-virtual, so no drink can override it;
// the steps a drink fills in are private pure virtual functions (a derived class may still override them).

const main = `
// {{abstractClass}}
class HotDrink {
public:
    virtual ~HotDrink() = default;

    // {{templateMethod}}
    void prepare() { // {{skeletonNonVirtual}} // @step:prepare
        boilWater(); // @step:boil
        brew(); // {{subclassFills}} // @step:cha-brew,coffee-brew,abstract-brew
        pourInCup(); // @step:pour
        if (wantsExtras()) addExtras(); // {{hookAsks}} // @step:hook,cha-hook,cha-extras,coffee-extras
    }

private:
    // {{sharedSteps}}
    void boilWater() { boil(filtered(water), 100); } // {{filterOnce}} // @step:boil
    void pourInCup() { pour(kettle, cup); } // @step:pour

    // {{abstractSteps}}
    virtual void brew() = 0; // @step:abstract-brew
    virtual void addExtras() = 0;

    // {{hookDefault}}
    virtual bool wantsExtras() const { return true; }
};

// {{concreteClasses}}
class Cha : public HotDrink {
public:
    explicit Cha(bool rong = false) : rong_(rong) {}
private:
    bool rong_;
    void brew() override { steep("tea leaves", 4); } // @step:cha-brew
    void addExtras() override { add("milk", "sugar"); } // @step:cha-extras
    bool wantsExtras() const override { return !rong_; } // {{rongNoExtras}} // @step:cha-hook
};

class Coffee : public HotDrink {
    void brew() override { stir("coffee powder"); } // @step:coffee-brew
    void addExtras() override { add("milk", "sugar"); } // @step:coffee-extras
};

// {{client}}
void serveOrder(std::unique_ptr<HotDrink> drink) {
    drink->prepare(); // {{sameCall}} // @step:order-cha,order-coffee,order-rong
}

serveOrder(std::make_unique<Coffee>()); // {{rahimCoffee}} // @step:order-coffee
serveOrder(std::make_unique<Cha>()); // @step:order-cha
serveOrder(std::make_unique<Cha>(true)); // {{mituRong}} // @step:order-rong
`

const without = `
// {{withoutIntro}}
void makeCha(bool rong = false) {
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

makeCoffee(); // {{eachOrder}} // @step:l1-order-coffee
makeCha(); // @step:l1-order-cha
makeCha(true); // @step:l1-order-rong
// {{withoutNext}}
`

const withPattern = `
// {{withAdd}}
class LemonCha : public HotDrink { // {{newClass}} // @step:build-extends
    void brew() override { steep("tea leaves", 2); } // {{lightBrew}} // @step:build-override,w-brew
    void addExtras() override { add("lemon", "sugar"); } // {{lemonExtras}} // @step:build-override,w-extras
};

// {{oldUnchanged}}
class HotDrink { // @step:build-same
public:
    void prepare() { // @step:w-prepare
        boilWater(); // @step:w-boil
        brew(); // @step:w-brew
        pourInCup(); // @step:w-pour
        if (wantsExtras()) addExtras(); // {{defaultHook}} // @step:w-hook,w-extras
    }
    // {{restSame}}
};
class Cha : public HotDrink { /* … */ }; // {{othersSame}} // @step:build-same
class Coffee : public HotDrink { /* … */ }; // @step:build-same

serveOrder(std::make_unique<LemonCha>()); // {{taniaLemon}} // @step:w-order
// {{withZero}}
`

export const cpp: CodeSet = {
  main: { filename: 'hot_drink.cpp', source: main },
  without: { filename: 'stall_without_template.cpp', source: without },
  with: { filename: 'lemon_cha.cpp', source: withPattern },
}
