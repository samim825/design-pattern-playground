import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.
// Ruby has no final methods or abstract classes: the base class raises NotImplementedError for the steps a
// drink must write, and prepare() is protected only by agreement.

const main = `
# {{abstractClass}}
class HotDrink
  # {{templateMethod}}
  def prepare # {{skeletonNoFinal}} # @step:prepare
    boil_water # @step:boil
    brew # {{subclassFills}} # @step:cha-brew,coffee-brew,abstract-brew
    pour_in_cup # @step:pour
    add_extras if wants_extras? # {{hookAsks}} # @step:hook,cha-hook,cha-extras,coffee-extras
  end

  private

  # {{sharedSteps}}
  def boil_water = boil(filtered(WATER), 100) # {{filterOnce}} # @step:boil
  def pour_in_cup = pour(KETTLE, CUP) # @step:pour

  # {{abstractSteps}}
  def brew = raise(NotImplementedError) # @step:abstract-brew
  def add_extras = raise(NotImplementedError)

  # {{hookDefault}}
  def wants_extras? = true
end

# {{concreteClasses}}
class Cha < HotDrink
  def initialize(rong: false) = @rong = rong

  private

  def brew = steep("tea leaves", 4) # @step:cha-brew
  def add_extras = add("milk", "sugar") # @step:cha-extras
  def wants_extras? = !@rong # {{rongNoExtras}} # @step:cha-hook
end

class Coffee < HotDrink
  private

  def brew = stir("coffee powder") # @step:coffee-brew
  def add_extras = add("milk", "sugar") # @step:coffee-extras
end

# {{client}}
def serve_order(drink)
  drink.prepare # {{sameCall}} # @step:order-cha,order-coffee,order-rong
end

serve_order(Coffee.new) # {{rahimCoffee}} # @step:order-coffee
serve_order(Cha.new) # @step:order-cha
serve_order(Cha.new(rong: true)) # {{mituRong}} # @step:order-rong
`

const without = `
# {{withoutIntro}}
def make_cha(rong: false)
  boil(WATER, 100) # {{fixHere}} # @step:l1-boil-cha,l1-fix
  steep("tea leaves", 4) # @step:l1-brew-cha
  pour(KETTLE, CUP) # @step:l1-pour-cha
  add("milk", "sugar") unless rong # {{patchRong}} # @step:l1-extras-cha
end

# {{copyPaste}}
def make_coffee
  boil(WATER, 100) # {{fixAgain}} # @step:l1-boil-coffee,l1-fix
  stir("coffee powder") # {{orderByHand}} # @step:l1-brew-coffee
  pour(KETTLE, CUP) # @step:l1-pour-coffee
  add("milk", "sugar") # @step:l1-extras-coffee
end

make_coffee # {{eachOrder}} # @step:l1-order-coffee
make_cha # @step:l1-order-cha
make_cha(rong: true) # @step:l1-order-rong
# {{withoutNext}}
`

const withPattern = `
# {{withAdd}}
class LemonCha < HotDrink # {{newClass}} # @step:build-extends
  private

  def brew = steep("tea leaves", 2) # {{lightBrew}} # @step:build-override,w-brew
  def add_extras = add("lemon", "sugar") # {{lemonExtras}} # @step:build-override,w-extras
end

# {{oldUnchanged}}
class HotDrink # @step:build-same
  def prepare # @step:w-prepare
    boil_water # @step:w-boil
    brew # @step:w-brew
    pour_in_cup # @step:w-pour
    add_extras if wants_extras? # {{defaultHook}} # @step:w-hook,w-extras
  end
  # {{restSame}}
end
class Cha < HotDrink; end # {{othersSame}} # @step:build-same
class Coffee < HotDrink; end # @step:build-same

serve_order(LemonCha.new) # {{taniaLemon}} # @step:w-order
# {{withZero}}
`

export const ruby: CodeSet = {
  main: { filename: 'hot_drink.rb', source: main },
  without: { filename: 'stall_without_template.rb', source: without },
  with: { filename: 'lemon_cha.rb', source: withPattern },
}
