import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.
// Python has no method overloading, so every visit method has its own name (visit_food, visit_clothing…),
// exactly as in the other languages. The items share their fields through a dataclass base.

const main = `
from abc import ABC, abstractmethod
from dataclasses import dataclass

# {{elementIface}}
@dataclass(frozen=True)
class CartItem(ABC):
    name: str
    price: int

    @abstractmethod
    def accept(self, v: "CartVisitor") -> None: ...

# {{visitorIface}}
class CartVisitor(ABC):
    @abstractmethod
    def visit_food(self, f: "Food") -> None: ...
    @abstractmethod
    def visit_clothing(self, c: "Clothing") -> None: ...
    @abstractmethod
    def visit_electronics(self, e: "Electronics") -> None: ...

# {{concreteElements}}
class Food(CartItem):
    def accept(self, v: CartVisitor) -> None:
        v.visit_food(self)  # {{doubleDispatch}} # @step:accept-food

class Clothing(CartItem):
    def accept(self, v: CartVisitor) -> None:
        v.visit_clothing(self)  # @step:accept-clothing

class Electronics(CartItem):
    def accept(self, v: CartVisitor) -> None:
        v.visit_electronics(self)  # @step:accept-electronics

# {{concreteVisitor}}
class VatVisitor(CartVisitor):
    def __init__(self) -> None:
        self.total = 0.0

    def visit_food(self, f: Food) -> None:
        self.total += 0 if f.price < 500 else f.price * 0.05  # {{under500}} # @step:visit-food
    def visit_clothing(self, c: Clothing) -> None:
        self.total += c.price * 0.10  # @step:visit-clothing
    def visit_electronics(self, e: Electronics) -> None:
        self.total += e.price * 0.15  # @step:visit-electronics

# {{objectStructure}}
class Cart:
    def __init__(self, items: list[CartItem]) -> None:
        self.items = items

    def checkout(self, v: CartVisitor) -> None:
        for item in self.items:
            item.accept(v)  # {{noTypeCheck}} # @step:loop

# {{client}}
cart = Cart([Food("chinigura rice", 600), Clothing("panjabi", 2000), Electronics("rice cooker", 3000)])  # {{nusratCart}}
vat = VatVisitor()
cart.checkout(vat)  # {{oneCall}} # @step:order
print(vat.total)  # {{vatTotal}} # @step:total
`

const without = `
# {{withoutIntro}}
@dataclass(frozen=True)
class Food:
    name: str
    price: int
    def vat(self) -> float: return 0 if self.price < 500 else self.price * 0.05  # {{ruleInFood}} # @step:l1-vat-food
    def discount(self) -> float: return 0  # {{editedForEid}} # @step:l1-disc-food

@dataclass(frozen=True)
class Clothing:
    name: str
    price: int
    def vat(self) -> float: return self.price * 0.10  # @step:l1-vat-clothing
    def discount(self) -> float: return self.price * 0.10  # {{editedAgain}} # @step:l1-disc-clothing

@dataclass(frozen=True)
class Electronics:
    name: str
    price: int
    def vat(self) -> float: return self.price * 0.15  # @step:l1-vat-electronics
    def discount(self) -> float: return self.price * 0.05  # @step:l1-disc-electronics

def checkout(items) -> float:  # {{everyClass}} # @step:l1-order-vat
    return sum(item.vat() for item in items)  # {{askEach}} # @step:l1-sum-vat,l1-total-vat

def eid_sale(items) -> float:  # {{newOperation}} # @step:l1-order-disc
    return sum(item.discount() for item in items)  # @step:l1-sum-disc,l1-total-disc
# {{withoutNext}}
`

const withPattern = `
# {{withAdd}}
class EidDiscountVisitor(CartVisitor):  # {{newVisitor}} # @step:build-implements
    def __init__(self) -> None:
        self.total = 0.0

    def visit_food(self, f: Food) -> None: pass  # {{noFoodOff}} # @step:build-visits,w-visit-food
    def visit_clothing(self, c: Clothing) -> None: self.total += c.price * 0.10  # @step:build-visits,w-visit-clothing
    def visit_electronics(self, e: Electronics) -> None: self.total += e.price * 0.05  # @step:build-visits,w-visit-electronics


# {{oldUnchanged}}
class Food(CartItem):  # @step:build-same
    def accept(self, v): v.visit_food(self)  # {{sameAccept}} # @step:w-accept-food
class Clothing(CartItem):  # @step:build-same
    def accept(self, v): v.visit_clothing(self)  # @step:w-accept-clothing
class Electronics(CartItem):  # @step:build-same
    def accept(self, v): v.visit_electronics(self)  # @step:w-accept-electronics
class Cart:  # @step:build-same
    def checkout(self, v):
        for item in self.items: item.accept(v)  # @step:w-loop
class VatVisitor(CartVisitor): ...  # {{vatSame}} # @step:build-same

eid = EidDiscountVisitor()
cart.checkout(eid)  # {{sameCheckout}} # @step:w-order
print(eid.total)  # {{eidTotal}} # @step:w-total
# {{withZero}}
# {{tradeOff}}
`

export const python: CodeSet = {
  main: { filename: 'cart_visitor.py', source: main },
  without: { filename: 'cart_without_visitor.py', source: without },
  with: { filename: 'eid_discount_visitor.py', source: withPattern },
}
