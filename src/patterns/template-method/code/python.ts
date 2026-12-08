import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.
// Python has no final methods: prepare() is protected only by agreement (typing.final is a hint for checkers).

const main = `
from abc import ABC, abstractmethod


# {{abstractClass}}
class HotDrink(ABC):
    # {{templateMethod}}
    def prepare(self) -> None:  # {{skeletonNoFinal}}  # @step:prepare
        self._boil_water()  # @step:boil
        self._brew()  # {{subclassFills}}  # @step:cha-brew,coffee-brew,abstract-brew
        self._pour_in_cup()  # @step:pour
        if self._wants_extras():  # {{hookAsks}}  # @step:hook,cha-hook
            self._add_extras()  # @step:cha-extras,coffee-extras

    # {{sharedSteps}}
    def _boil_water(self) -> None:
        boil(filtered(water), 100)  # {{filterOnce}}  # @step:boil

    def _pour_in_cup(self) -> None:
        pour(kettle, cup)  # @step:pour

    # {{abstractSteps}}
    @abstractmethod
    def _brew(self) -> None: ...  # @step:abstract-brew

    @abstractmethod
    def _add_extras(self) -> None: ...

    # {{hookDefault}}
    def _wants_extras(self) -> bool:
        return True


# {{concreteClasses}}
class Cha(HotDrink):
    def __init__(self, rong: bool = False) -> None:
        self.rong = rong

    def _brew(self) -> None: steep("tea leaves", 4)  # @step:cha-brew
    def _add_extras(self) -> None: add("milk", "sugar")  # @step:cha-extras
    def _wants_extras(self) -> bool: return not self.rong  # {{rongNoExtras}}  # @step:cha-hook


class Coffee(HotDrink):
    def _brew(self) -> None: stir("coffee powder")  # @step:coffee-brew
    def _add_extras(self) -> None: add("milk", "sugar")  # @step:coffee-extras


# {{client}}
def serve_order(drink: HotDrink) -> None:
    drink.prepare()  # {{sameCall}}  # @step:order-cha,order-coffee,order-rong


serve_order(Coffee())  # {{rahimCoffee}}  # @step:order-coffee
serve_order(Cha())  # @step:order-cha
serve_order(Cha(rong=True))  # {{mituRong}}  # @step:order-rong
`

const without = `
# {{withoutIntro}}
def make_cha(rong: bool = False) -> None:
    boil(water, 100)  # {{fixHere}}  # @step:l1-boil-cha,l1-fix
    steep("tea leaves", 4)  # @step:l1-brew-cha
    pour(kettle, cup)  # @step:l1-pour-cha
    if not rong:  # {{patchRong}}  # @step:l1-extras-cha
        add("milk", "sugar")  # @step:l1-extras-cha


# {{copyPaste}}
def make_coffee() -> None:
    boil(water, 100)  # {{fixAgain}}  # @step:l1-boil-coffee,l1-fix
    stir("coffee powder")  # {{orderByHand}}  # @step:l1-brew-coffee
    pour(kettle, cup)  # @step:l1-pour-coffee
    add("milk", "sugar")  # @step:l1-extras-coffee


make_coffee()  # {{eachOrder}}  # @step:l1-order-coffee
make_cha()  # @step:l1-order-cha
make_cha(rong=True)  # @step:l1-order-rong
# {{withoutNext}}
`

const withPattern = `
# {{withAdd}}
class LemonCha(HotDrink):  # {{newClass}}  # @step:build-extends
    def _brew(self) -> None: steep("tea leaves", 2)  # {{lightBrew}}  # @step:build-override,w-brew
    def _add_extras(self) -> None: add("lemon", "sugar")  # {{lemonExtras}}  # @step:build-override,w-extras


# {{oldUnchanged}}
class HotDrink(ABC):  # @step:build-same
    def prepare(self) -> None:  # @step:w-prepare
        self._boil_water()  # @step:w-boil
        self._brew()  # @step:w-brew
        self._pour_in_cup()  # @step:w-pour
        if self._wants_extras():  # {{defaultHook}}  # @step:w-hook
            self._add_extras()  # @step:w-extras
    # {{restSame}}


class Cha(HotDrink): ...  # {{othersSame}}  # @step:build-same
class Coffee(HotDrink): ...  # @step:build-same

serve_order(LemonCha())  # {{taniaLemon}}  # @step:w-order
# {{withZero}}
`

export const python: CodeSet = {
  main: { filename: 'hot_drink.py', source: main },
  without: { filename: 'stall_without_template.py', source: without },
  with: { filename: 'lemon_cha.py', source: withPattern },
}
