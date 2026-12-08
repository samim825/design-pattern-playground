import type { CodeSet } from '@/types/pattern'

/*
 * Conventions (see CLAUDE.md):
 *   // {{key}}        → translated comment from content.<lang>.ts → codeComments[key]
 *   // @step:a,b      → this line lights up while visual step a or b runs (stripped on display)
 * The VAT and discount rates are simplified, made-up rates for the story.
 * In `with`, the old classes are shortened (constructors and fields left out).
 */

const main = `
// {{elementIface}}
interface CartItem {
  accept(v: CartVisitor): void;
}

// {{visitorIface}}
interface CartVisitor {
  visitFood(f: Food): void;
  visitClothing(c: Clothing): void;
  visitElectronics(e: Electronics): void;
}

// {{concreteElements}}
class Food implements CartItem {
  constructor(readonly name: string, readonly price: number) {}
  accept(v: CartVisitor): void { v.visitFood(this); } // {{doubleDispatch}} // @step:accept-food
}

class Clothing implements CartItem {
  constructor(readonly name: string, readonly price: number) {}
  accept(v: CartVisitor): void { v.visitClothing(this); } // @step:accept-clothing
}

class Electronics implements CartItem {
  constructor(readonly name: string, readonly price: number) {}
  accept(v: CartVisitor): void { v.visitElectronics(this); } // @step:accept-electronics
}

// {{concreteVisitor}}
class VatVisitor implements CartVisitor {
  total = 0;
  visitFood(f: Food): void { this.total += f.price < 500 ? 0 : f.price * 0.05; } // {{under500}} // @step:visit-food
  visitClothing(c: Clothing): void { this.total += c.price * 0.1; } // @step:visit-clothing
  visitElectronics(e: Electronics): void { this.total += e.price * 0.15; } // @step:visit-electronics
}

// {{objectStructure}}
class Cart {
  constructor(private readonly items: CartItem[]) {}
  checkout(v: CartVisitor): void {
    for (const item of this.items) item.accept(v); // {{noTypeCheck}} // @step:loop
  }
}

// {{client}}
const cart = new Cart([ // {{nusratCart}}
  new Food('chinigura rice', 600),
  new Clothing('panjabi', 2000),
  new Electronics('rice cooker', 3000),
]);
const vat = new VatVisitor();
cart.checkout(vat); // {{oneCall}} // @step:order
console.log(vat.total); // {{vatTotal}} // @step:total
`

const without = `
// {{withoutIntro}}
interface Item { vat(): number; discount(): number; } // {{everyClass}}

class Food implements Item {
  constructor(readonly name: string, readonly price: number) {}
  vat(): number { return this.price < 500 ? 0 : this.price * 0.05; } // {{ruleInFood}} // @step:l1-vat-food
  discount(): number { return 0; } // {{editedForEid}} // @step:l1-disc-food
}
class Clothing implements Item {
  constructor(readonly name: string, readonly price: number) {}
  vat(): number { return this.price * 0.1; } // @step:l1-vat-clothing
  discount(): number { return this.price * 0.1; } // {{editedAgain}} // @step:l1-disc-clothing
}
class Electronics implements Item {
  constructor(readonly name: string, readonly price: number) {}
  vat(): number { return this.price * 0.15; } // @step:l1-vat-electronics
  discount(): number { return this.price * 0.05; } // @step:l1-disc-electronics
}

function checkout(items: Item[]): number { // @step:l1-order-vat
  let vat = 0;
  for (const item of items) vat += item.vat(); // {{askEach}} // @step:l1-sum-vat
  return vat; // @step:l1-total-vat
}
function eidSale(items: Item[]): number { // {{newOperation}} // @step:l1-order-disc
  let off = 0;
  for (const item of items) off += item.discount(); // @step:l1-sum-disc
  return off; // @step:l1-total-disc
}
// {{withoutNext}}
`

const withPattern = `
// {{withAdd}}
class EidDiscountVisitor implements CartVisitor { // {{newVisitor}} // @step:build-implements
  total = 0;
  visitFood(f: Food): void {} // {{noFoodOff}} // @step:build-visits,w-visit-food
  visitClothing(c: Clothing): void { this.total += c.price * 0.1; } // @step:build-visits,w-visit-clothing
  visitElectronics(e: Electronics): void { this.total += e.price * 0.05; } // @step:build-visits,w-visit-electronics
}

// {{oldUnchanged}}
class Food implements CartItem { // @step:build-same
  accept(v: CartVisitor): void { v.visitFood(this); } // {{sameAccept}} // @step:w-accept-food
}
class Clothing implements CartItem { // @step:build-same
  accept(v: CartVisitor): void { v.visitClothing(this); } // @step:w-accept-clothing
}
class Electronics implements CartItem { // @step:build-same
  accept(v: CartVisitor): void { v.visitElectronics(this); } // @step:w-accept-electronics
}
class Cart { // @step:build-same
  checkout(v: CartVisitor): void { for (const item of this.items) item.accept(v); } // @step:w-loop
}
class VatVisitor implements CartVisitor { /* … */ } // {{vatSame}} // @step:build-same

const eid = new EidDiscountVisitor();
cart.checkout(eid); // {{sameCheckout}} // @step:w-order
console.log(eid.total); // {{eidTotal}} // @step:w-total
// {{withZero}}
// {{tradeOff}}
`

export const ts: CodeSet = {
  main: { filename: 'cart-visitor.ts', source: main },
  without: { filename: 'cart-without-visitor.ts', source: without },
  with: { filename: 'eid-discount-visitor.ts', source: withPattern },
}
