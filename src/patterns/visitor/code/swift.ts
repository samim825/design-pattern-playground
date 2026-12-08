import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.
// Swift: the items are value types (struct) and the visitor is a class, because it collects a running total.

const main = `
// {{elementIface}}
protocol CartItem {
    func accept(_ v: any CartVisitor)
}

// {{visitorIface}}
protocol CartVisitor: AnyObject {
    func visitFood(_ f: Food)
    func visitClothing(_ c: Clothing)
    func visitElectronics(_ e: Electronics)
}

// {{concreteElements}}
struct Food: CartItem {
    let name: String, price: Double
    func accept(_ v: any CartVisitor) { v.visitFood(self) } // {{doubleDispatch}} // @step:accept-food
}

struct Clothing: CartItem {
    let name: String, price: Double
    func accept(_ v: any CartVisitor) { v.visitClothing(self) } // @step:accept-clothing
}

struct Electronics: CartItem {
    let name: String, price: Double
    func accept(_ v: any CartVisitor) { v.visitElectronics(self) } // @step:accept-electronics
}

// {{concreteVisitor}}
final class VatVisitor: CartVisitor {
    private(set) var total = 0.0
    func visitFood(_ f: Food) { total += f.price < 500 ? 0 : f.price * 0.05 } // {{under500}} // @step:visit-food
    func visitClothing(_ c: Clothing) { total += c.price * 0.10 } // @step:visit-clothing
    func visitElectronics(_ e: Electronics) { total += e.price * 0.15 } // @step:visit-electronics
}

// {{objectStructure}}
struct Cart {
    let items: [any CartItem]
    func checkout(_ v: any CartVisitor) {
        for item in items { item.accept(v) } // {{noTypeCheck}} // @step:loop
    }
}

// {{client}}
let cart = Cart(items: [ // {{nusratCart}}
    Food(name: "chinigura rice", price: 600),
    Clothing(name: "panjabi", price: 2000),
    Electronics(name: "rice cooker", price: 3000),
])
let vat = VatVisitor()
cart.checkout(vat) // {{oneCall}} // @step:order
print(vat.total) // {{vatTotal}} // @step:total
`

const without = `
// {{withoutIntro}}
protocol Item { func vat() -> Double; func discount() -> Double } // {{everyClass}}

struct Food: Item {
    let name: String, price: Double
    func vat() -> Double { price < 500 ? 0 : price * 0.05 } // {{ruleInFood}} // @step:l1-vat-food
    func discount() -> Double { 0 } // {{editedForEid}} // @step:l1-disc-food
}
struct Clothing: Item {
    let name: String, price: Double
    func vat() -> Double { price * 0.10 } // @step:l1-vat-clothing
    func discount() -> Double { price * 0.10 } // {{editedAgain}} // @step:l1-disc-clothing
}
struct Electronics: Item {
    let name: String, price: Double
    func vat() -> Double { price * 0.15 } // @step:l1-vat-electronics
    func discount() -> Double { price * 0.05 } // @step:l1-disc-electronics
}

func checkout(_ items: [any Item]) -> Double { // @step:l1-order-vat
    items.reduce(0) { sum, item in sum + item.vat() } // {{askEach}} // @step:l1-sum-vat,l1-total-vat
}
func eidSale(_ items: [any Item]) -> Double { // {{newOperation}} // @step:l1-order-disc
    items.reduce(0) { sum, item in sum + item.discount() } // @step:l1-sum-disc,l1-total-disc
}
// {{withoutNext}}
`

const withPattern = `
// {{withAdd}}
final class EidDiscountVisitor: CartVisitor { // {{newVisitor}} // @step:build-implements
    private(set) var total = 0.0
    func visitFood(_ f: Food) {} // {{noFoodOff}} // @step:build-visits,w-visit-food
    func visitClothing(_ c: Clothing) { total += c.price * 0.10 } // @step:build-visits,w-visit-clothing
    func visitElectronics(_ e: Electronics) { total += e.price * 0.05 } // @step:build-visits,w-visit-electronics
}

// {{oldUnchanged}}
struct Food: CartItem { // @step:build-same
    func accept(_ v: any CartVisitor) { v.visitFood(self) } // {{sameAccept}} // @step:w-accept-food
}
struct Clothing: CartItem { // @step:build-same
    func accept(_ v: any CartVisitor) { v.visitClothing(self) } // @step:w-accept-clothing
}
struct Electronics: CartItem { // @step:build-same
    func accept(_ v: any CartVisitor) { v.visitElectronics(self) } // @step:w-accept-electronics
}
struct Cart { // @step:build-same
    func checkout(_ v: any CartVisitor) { for item in items { item.accept(v) } } // @step:w-loop
}
final class VatVisitor: CartVisitor { /* … */ } // {{vatSame}} // @step:build-same

let eid = EidDiscountVisitor()
cart.checkout(eid) // {{sameCheckout}} // @step:w-order
print(eid.total) // {{eidTotal}} // @step:w-total
// {{withZero}}
// {{tradeOff}}
`

export const swift: CodeSet = {
  main: { filename: 'CartVisitor.swift', source: main },
  without: { filename: 'CartWithoutVisitor.swift', source: without },
  with: { filename: 'EidDiscountVisitor.swift', source: withPattern },
}
