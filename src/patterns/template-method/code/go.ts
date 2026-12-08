import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.
// Go: no inheritance and no abstract classes. The template method becomes a plain Prepare() function that
// takes the varying steps as an interface (DrinkSteps); the shared steps are package functions. Because
// Prepare() is not a method of the drink, no drink can replace it. The hook is a small optional interface.

const main = `
// {{abstractSteps}}
type DrinkSteps interface {
    Brew() // @step:abstract-brew
    AddExtras()
}

// {{hookDefault}}
type ExtrasHook interface{ WantsExtras() bool }

// {{abstractClass}}
// {{templateMethod}}
func Prepare(d DrinkSteps) { // {{skeletonFunc}} // @step:prepare
    boilWater() // @step:boil
    d.Brew() // {{subclassFills}} // @step:cha-brew,coffee-brew,abstract-brew
    pourInCup() // @step:pour
    if wantsExtras(d) { // {{hookAsks}} // @step:hook,cha-hook
        d.AddExtras() // @step:cha-extras,coffee-extras
    }
}

// {{sharedSteps}}
func boilWater() { boil(filtered(water), 100) } // {{filterOnce}} // @step:boil
func pourInCup() { pour(kettle, cup) } // @step:pour
func wantsExtras(d DrinkSteps) bool {
    if h, ok := d.(ExtrasHook); ok {
        return h.WantsExtras()
    }
    return true
}

// {{concreteClasses}}
type Cha struct{ Rong bool }

func (c Cha) Brew()             { steep("tea leaves", 4) } // @step:cha-brew
func (c Cha) AddExtras()        { add("milk", "sugar") } // @step:cha-extras
func (c Cha) WantsExtras() bool { return !c.Rong } // {{rongNoExtras}} // @step:cha-hook

type Coffee struct{}

func (Coffee) Brew()      { stir("coffee powder") } // @step:coffee-brew
func (Coffee) AddExtras() { add("milk", "sugar") } // @step:coffee-extras

// {{client}}
func ServeOrder(d DrinkSteps) {
    Prepare(d) // {{sameCall}} // @step:order-cha,order-coffee,order-rong
}

ServeOrder(Coffee{}) // {{rahimCoffee}} // @step:order-coffee
ServeOrder(Cha{}) // @step:order-cha
ServeOrder(Cha{Rong: true}) // {{mituRong}} // @step:order-rong
`

const without = `
// {{withoutIntro}}
func MakeCha(rong bool) {
    boil(water, 100) // {{fixHere}} // @step:l1-boil-cha,l1-fix
    steep("tea leaves", 4) // @step:l1-brew-cha
    pour(kettle, cup) // @step:l1-pour-cha
    if !rong { // {{patchRong}} // @step:l1-extras-cha
        add("milk", "sugar") // @step:l1-extras-cha
    }
}

// {{copyPaste}}
func MakeCoffee() {
    boil(water, 100) // {{fixAgain}} // @step:l1-boil-coffee,l1-fix
    stir("coffee powder") // {{orderByHand}} // @step:l1-brew-coffee
    pour(kettle, cup) // @step:l1-pour-coffee
    add("milk", "sugar") // @step:l1-extras-coffee
}

MakeCoffee() // {{eachOrder}} // @step:l1-order-coffee
MakeCha(false) // @step:l1-order-cha
MakeCha(true) // @step:l1-order-rong
// {{withoutNext}}
`

const withPattern = `
// {{withAdd}}
type LemonCha struct{} // {{newClass}} // @step:build-extends

func (LemonCha) Brew()      { steep("tea leaves", 2) } // {{lightBrew}} // @step:build-override,w-brew
func (LemonCha) AddExtras() { add("lemon", "sugar") } // {{lemonExtras}} // @step:build-override,w-extras

// {{oldUnchanged}}
func Prepare(d DrinkSteps) { // @step:build-same,w-prepare
    boilWater() // @step:w-boil
    d.Brew() // @step:w-brew
    pourInCup() // @step:w-pour
    if wantsExtras(d) { // {{defaultHook}} // @step:w-hook
        d.AddExtras() // @step:w-extras
    }
}
// {{restSame}}
type Cha struct{ Rong bool } // {{othersSame}} // @step:build-same
type Coffee struct{} // @step:build-same

ServeOrder(LemonCha{}) // {{taniaLemon}} // @step:w-order
// {{withZero}}
`

export const go: CodeSet = {
  main: { filename: 'hot_drink.go', source: main },
  without: { filename: 'stall_without_template.go', source: without },
  with: { filename: 'lemon_cha.go', source: withPattern },
}
