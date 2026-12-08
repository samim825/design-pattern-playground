import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.
// Swift has no abstract classes: HotDrink is a protocol. brew() and addExtras() are requirements every drink
// must write; prepare() and the shared steps live in a protocol extension. prepare() is not a requirement,
// so it is statically dispatched and a drink can't replace it. The hook is a requirement with a default.

const main = `
// {{abstractClass}}
protocol HotDrink {
    // {{abstractSteps}}
    func brew() // @step:abstract-brew
    func addExtras()
    func wantsExtras() -> Bool
}

extension HotDrink {
    // {{templateMethod}}
    func prepare() { // {{skeletonExt}} // @step:prepare
        boilWater() // @step:boil
        brew() // {{subclassFills}} // @step:cha-brew,coffee-brew,abstract-brew
        pourInCup() // @step:pour
        if wantsExtras() { addExtras() } // {{hookAsks}} // @step:hook,cha-hook,cha-extras,coffee-extras
    }

    // {{sharedSteps}}
    func boilWater() { boil(filtered(water), 100) } // {{filterOnce}} // @step:boil
    func pourInCup() { pour(kettle, cup) } // @step:pour

    // {{hookDefault}}
    func wantsExtras() -> Bool { true }
}

// {{concreteClasses}}
struct Cha: HotDrink {
    var rong = false

    func brew() { steep("tea leaves", 4) } // @step:cha-brew
    func addExtras() { add("milk", "sugar") } // @step:cha-extras
    func wantsExtras() -> Bool { !rong } // {{rongNoExtras}} // @step:cha-hook
}

struct Coffee: HotDrink {
    func brew() { stir("coffee powder") } // @step:coffee-brew
    func addExtras() { add("milk", "sugar") } // @step:coffee-extras
}

// {{client}}
func serveOrder(_ drink: any HotDrink) {
    drink.prepare() // {{sameCall}} // @step:order-cha,order-coffee,order-rong
}

serveOrder(Coffee()) // {{rahimCoffee}} // @step:order-coffee
serveOrder(Cha()) // @step:order-cha
serveOrder(Cha(rong: true)) // {{mituRong}} // @step:order-rong
`

const without = `
// {{withoutIntro}}
func makeCha(rong: Bool = false) {
    boil(water, 100) // {{fixHere}} // @step:l1-boil-cha,l1-fix
    steep("tea leaves", 4) // @step:l1-brew-cha
    pour(kettle, cup) // @step:l1-pour-cha
    if !rong { add("milk", "sugar") } // {{patchRong}} // @step:l1-extras-cha
}

// {{copyPaste}}
func makeCoffee() {
    boil(water, 100) // {{fixAgain}} // @step:l1-boil-coffee,l1-fix
    stir("coffee powder") // {{orderByHand}} // @step:l1-brew-coffee
    pour(kettle, cup) // @step:l1-pour-coffee
    add("milk", "sugar") // @step:l1-extras-coffee
}

makeCoffee() // {{eachOrder}} // @step:l1-order-coffee
makeCha() // @step:l1-order-cha
makeCha(rong: true) // @step:l1-order-rong
// {{withoutNext}}
`

const withPattern = `
// {{withAdd}}
struct LemonCha: HotDrink { // {{newClass}} // @step:build-extends
    func brew() { steep("tea leaves", 2) } // {{lightBrew}} // @step:build-override,w-brew
    func addExtras() { add("lemon", "sugar") } // {{lemonExtras}} // @step:build-override,w-extras
}

// {{oldUnchanged}}
extension HotDrink { // @step:build-same
    func prepare() { // @step:w-prepare
        boilWater() // @step:w-boil
        brew() // @step:w-brew
        pourInCup() // @step:w-pour
        if wantsExtras() { addExtras() } // {{defaultHook}} // @step:w-hook,w-extras
    }
    // {{restSame}}
}
struct Cha: HotDrink { /* … */ } // {{othersSame}} // @step:build-same
struct Coffee: HotDrink { /* … */ } // @step:build-same

serveOrder(LemonCha()) // {{taniaLemon}} // @step:w-order
// {{withZero}}
`

export const swift: CodeSet = {
  main: { filename: 'HotDrink.swift', source: main },
  without: { filename: 'StallWithoutTemplate.swift', source: without },
  with: { filename: 'LemonCha.swift', source: withPattern },
}
