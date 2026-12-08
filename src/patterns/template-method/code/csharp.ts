import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.
// C#: Prepare() is simply not virtual, so no drink can override it; the varying steps are protected abstract.

const main = `
// {{abstractClass}}
public abstract class HotDrink
{
    // {{templateMethod}}
    public void Prepare() // {{skeletonNonVirtual}} // @step:prepare
    {
        BoilWater(); // @step:boil
        Brew(); // {{subclassFills}} // @step:cha-brew,coffee-brew,abstract-brew
        PourInCup(); // @step:pour
        if (WantsExtras()) AddExtras(); // {{hookAsks}} // @step:hook,cha-hook,cha-extras,coffee-extras
    }

    // {{sharedSteps}}
    private void BoilWater() => Boil(Filtered(water), 100); // {{filterOnce}} // @step:boil
    private void PourInCup() => Pour(kettle, cup); // @step:pour

    // {{abstractSteps}}
    protected abstract void Brew(); // @step:abstract-brew
    protected abstract void AddExtras();

    // {{hookDefault}}
    protected virtual bool WantsExtras() => true;
}

// {{concreteClasses}}
public class Cha(bool rong = false) : HotDrink
{
    protected override void Brew() => Steep("tea leaves", 4); // @step:cha-brew
    protected override void AddExtras() => Add("milk", "sugar"); // @step:cha-extras
    protected override bool WantsExtras() => !rong; // {{rongNoExtras}} // @step:cha-hook
}

public class Coffee : HotDrink
{
    protected override void Brew() => Stir("coffee powder"); // @step:coffee-brew
    protected override void AddExtras() => Add("milk", "sugar"); // @step:coffee-extras
}

// {{client}}
static void ServeOrder(HotDrink drink)
{
    drink.Prepare(); // {{sameCall}} // @step:order-cha,order-coffee,order-rong
}

ServeOrder(new Coffee()); // {{rahimCoffee}} // @step:order-coffee
ServeOrder(new Cha()); // @step:order-cha
ServeOrder(new Cha(rong: true)); // {{mituRong}} // @step:order-rong
`

const without = `
// {{withoutIntro}}
public class Stall
{
    public void MakeCha(bool rong = false)
    {
        Boil(water, 100); // {{fixHere}} // @step:l1-boil-cha,l1-fix
        Steep("tea leaves", 4); // @step:l1-brew-cha
        Pour(kettle, cup); // @step:l1-pour-cha
        if (!rong) Add("milk", "sugar"); // {{patchRong}} // @step:l1-extras-cha
    }

    // {{copyPaste}}
    public void MakeCoffee()
    {
        Boil(water, 100); // {{fixAgain}} // @step:l1-boil-coffee,l1-fix
        Stir("coffee powder"); // {{orderByHand}} // @step:l1-brew-coffee
        Pour(kettle, cup); // @step:l1-pour-coffee
        Add("milk", "sugar"); // @step:l1-extras-coffee
    }
}

stall.MakeCoffee(); // {{eachOrder}} // @step:l1-order-coffee
stall.MakeCha(); // @step:l1-order-cha
stall.MakeCha(rong: true); // @step:l1-order-rong
// {{withoutNext}}
`

const withPattern = `
// {{withAdd}}
public class LemonCha : HotDrink // {{newClass}} // @step:build-extends
{
    protected override void Brew() => Steep("tea leaves", 2); // {{lightBrew}} // @step:build-override,w-brew
    protected override void AddExtras() => Add("lemon", "sugar"); // {{lemonExtras}} // @step:build-override,w-extras
}

// {{oldUnchanged}}
public abstract class HotDrink // @step:build-same
{
    public void Prepare() // @step:w-prepare
    {
        BoilWater(); // @step:w-boil
        Brew(); // @step:w-brew
        PourInCup(); // @step:w-pour
        if (WantsExtras()) AddExtras(); // {{defaultHook}} // @step:w-hook,w-extras
    }
    // {{restSame}}
}
public class Cha(bool rong = false) : HotDrink { /* … */ } // {{othersSame}} // @step:build-same
public class Coffee : HotDrink { /* … */ } // @step:build-same

ServeOrder(new LemonCha()); // {{taniaLemon}} // @step:w-order
// {{withZero}}
`

export const csharp: CodeSet = {
  main: { filename: 'HotDrink.cs', source: main },
  without: { filename: 'StallWithoutTemplate.cs', source: without },
  with: { filename: 'LemonCha.cs', source: withPattern },
}
