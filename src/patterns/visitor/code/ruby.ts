import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.
// Ruby: duck typing, so the two "interfaces" are modules whose methods raise NotImplementedError. Ruby has no
// overloading either, so the item still calls back the visit method named for its own type.

const main = `
# {{elementIface}}
module CartItem
  def accept(visitor) = raise(NotImplementedError)
end

# {{visitorIface}}
module CartVisitor
  def visit_food(food) = raise(NotImplementedError)
  def visit_clothing(clothing) = raise(NotImplementedError)
  def visit_electronics(electronics) = raise(NotImplementedError)
end

# {{concreteElements}}
Food = Data.define(:name, :price) do
  include CartItem
  def accept(visitor) = visitor.visit_food(self) # {{doubleDispatch}} # @step:accept-food
end

Clothing = Data.define(:name, :price) do
  include CartItem
  def accept(visitor) = visitor.visit_clothing(self) # @step:accept-clothing
end

Electronics = Data.define(:name, :price) do
  include CartItem
  def accept(visitor) = visitor.visit_electronics(self) # @step:accept-electronics
end

# {{concreteVisitor}}
class VatVisitor
  include CartVisitor
  attr_reader :total

  def initialize
    @total = 0
  end

  def visit_food(food)
    @total += food.price * 0.05 unless food.price < 500 # {{under500}} # @step:visit-food
  end

  def visit_clothing(clothing) = @total += clothing.price * 0.10 # @step:visit-clothing
  def visit_electronics(electronics) = @total += electronics.price * 0.15 # @step:visit-electronics
end

# {{objectStructure}}
Cart = Data.define(:items) do
  def checkout(visitor) = items.each { |item| item.accept(visitor) } # {{noTypeCheck}} # @step:loop
end

# {{client}}
cart = Cart.new(items: [ # {{nusratCart}}
  Food.new("chinigura rice", 600), Clothing.new("panjabi", 2000), Electronics.new("rice cooker", 3000)
])
vat = VatVisitor.new
cart.checkout(vat) # {{oneCall}} # @step:order
puts vat.total # {{vatTotal}} # @step:total
`

const without = `
# {{withoutIntro}}
# {{everyClass}}
Food = Data.define(:name, :price) do
  def vat = price < 500 ? 0 : price * 0.05 # {{ruleInFood}} # @step:l1-vat-food
  def discount = 0 # {{editedForEid}} # @step:l1-disc-food
end

Clothing = Data.define(:name, :price) do
  def vat = price * 0.10 # @step:l1-vat-clothing
  def discount = price * 0.10 # {{editedAgain}} # @step:l1-disc-clothing
end

Electronics = Data.define(:name, :price) do
  def vat = price * 0.15 # @step:l1-vat-electronics
  def discount = price * 0.05 # @step:l1-disc-electronics
end

def checkout(items) # @step:l1-order-vat
  items.sum(&:vat) # {{askEach}} # @step:l1-sum-vat,l1-total-vat
end

def eid_sale(items) # {{newOperation}} # @step:l1-order-disc
  items.sum(&:discount) # @step:l1-sum-disc,l1-total-disc
end
# {{withoutNext}}
`

const withPattern = `
# {{withAdd}}
class EidDiscountVisitor # {{newVisitor}} # @step:build-implements
  include CartVisitor
  attr_reader :total

  def initialize
    @total = 0
  end

  def visit_food(food) = nil # {{noFoodOff}} # @step:build-visits,w-visit-food
  def visit_clothing(clothing) = @total += clothing.price * 0.10 # @step:build-visits,w-visit-clothing
  def visit_electronics(electronics) = @total += electronics.price * 0.05 # @step:build-visits,w-visit-electronics
end

# {{oldUnchanged}}
Food = Data.define(:name, :price) do # @step:build-same
  def accept(visitor) = visitor.visit_food(self) # {{sameAccept}} # @step:w-accept-food
end
Clothing = Data.define(:name, :price) do # @step:build-same
  def accept(visitor) = visitor.visit_clothing(self) # @step:w-accept-clothing
end
Electronics = Data.define(:name, :price) do # @step:build-same
  def accept(visitor) = visitor.visit_electronics(self) # @step:w-accept-electronics
end
Cart = Data.define(:items) do # @step:build-same
  def checkout(visitor) = items.each { |item| item.accept(visitor) } # @step:w-loop
end
class VatVisitor; end # {{vatSame}} # @step:build-same

eid = EidDiscountVisitor.new
cart.checkout(eid) # {{sameCheckout}} # @step:w-order
puts eid.total # {{eidTotal}} # @step:w-total
# {{withZero}}
# {{tradeOff}}
`

export const ruby: CodeSet = {
  main: { filename: 'cart_visitor.rb', source: main },
  without: { filename: 'cart_without_visitor.rb', source: without },
  with: { filename: 'eid_discount_visitor.rb', source: withPattern },
}
