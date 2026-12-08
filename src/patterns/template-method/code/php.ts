import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.

const main = `<?php
// {{abstractClass}}
abstract class HotDrink
{
    // {{templateMethod}}
    final public function prepare(): void // {{skeletonFinal}} // @step:prepare
    {
        $this->boilWater(); // @step:boil
        $this->brew(); // {{subclassFills}} // @step:cha-brew,coffee-brew,abstract-brew
        $this->pourInCup(); // @step:pour
        if ($this->wantsExtras()) $this->addExtras(); // {{hookAsks}} // @step:hook,cha-hook,cha-extras,coffee-extras
    }

    // {{sharedSteps}}
    private function boilWater(): void { boil(filtered(WATER), 100); } // {{filterOnce}} // @step:boil
    private function pourInCup(): void { pour(KETTLE, CUP); } // @step:pour

    // {{abstractSteps}}
    abstract protected function brew(): void; // @step:abstract-brew
    abstract protected function addExtras(): void;

    // {{hookDefault}}
    protected function wantsExtras(): bool { return true; }
}

// {{concreteClasses}}
final class Cha extends HotDrink
{
    public function __construct(private readonly bool $rong = false) {}

    protected function brew(): void { steep('tea leaves', 4); } // @step:cha-brew
    protected function addExtras(): void { add('milk', 'sugar'); } // @step:cha-extras
    protected function wantsExtras(): bool { return !$this->rong; } // {{rongNoExtras}} // @step:cha-hook
}

final class Coffee extends HotDrink
{
    protected function brew(): void { stir('coffee powder'); } // @step:coffee-brew
    protected function addExtras(): void { add('milk', 'sugar'); } // @step:coffee-extras
}

// {{client}}
function serveOrder(HotDrink $drink): void
{
    $drink->prepare(); // {{sameCall}} // @step:order-cha,order-coffee,order-rong
}

serveOrder(new Coffee()); // {{rahimCoffee}} // @step:order-coffee
serveOrder(new Cha()); // @step:order-cha
serveOrder(new Cha(rong: true)); // {{mituRong}} // @step:order-rong
`

const without = `<?php
// {{withoutIntro}}
function makeCha(bool $rong = false): void
{
    boil(WATER, 100); // {{fixHere}} // @step:l1-boil-cha,l1-fix
    steep('tea leaves', 4); // @step:l1-brew-cha
    pour(KETTLE, CUP); // @step:l1-pour-cha
    if (!$rong) add('milk', 'sugar'); // {{patchRong}} // @step:l1-extras-cha
}

// {{copyPaste}}
function makeCoffee(): void
{
    boil(WATER, 100); // {{fixAgain}} // @step:l1-boil-coffee,l1-fix
    stir('coffee powder'); // {{orderByHand}} // @step:l1-brew-coffee
    pour(KETTLE, CUP); // @step:l1-pour-coffee
    add('milk', 'sugar'); // @step:l1-extras-coffee
}

makeCoffee(); // {{eachOrder}} // @step:l1-order-coffee
makeCha(); // @step:l1-order-cha
makeCha(rong: true); // @step:l1-order-rong
// {{withoutNext}}
`

const withPattern = `<?php
// {{withAdd}}
final class LemonCha extends HotDrink // {{newClass}} // @step:build-extends
{
    protected function brew(): void { steep('tea leaves', 2); } // {{lightBrew}} // @step:build-override,w-brew
    protected function addExtras(): void { add('lemon', 'sugar'); } // {{lemonExtras}} // @step:build-override,w-extras
}

// {{oldUnchanged}}
abstract class HotDrink // @step:build-same
{
    final public function prepare(): void // @step:w-prepare
    {
        $this->boilWater(); // @step:w-boil
        $this->brew(); // @step:w-brew
        $this->pourInCup(); // @step:w-pour
        if ($this->wantsExtras()) $this->addExtras(); // {{defaultHook}} // @step:w-hook,w-extras
    }
    // {{restSame}}
}
final class Cha extends HotDrink { /* … */ } // {{othersSame}} // @step:build-same
final class Coffee extends HotDrink { /* … */ } // @step:build-same

serveOrder(new LemonCha()); // {{taniaLemon}} // @step:w-order
// {{withZero}}
`

export const php: CodeSet = {
  main: { filename: 'HotDrink.php', source: main },
  without: { filename: 'StallWithoutTemplate.php', source: without },
  with: { filename: 'LemonCha.php', source: withPattern },
}
