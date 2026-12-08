import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.

const main = `
// {{elementIface}}
interface CartItem {
    void accept(CartVisitor v);
}

// {{visitorIface}}
interface CartVisitor {
    void visitFood(Food f);
    void visitClothing(Clothing c);
    void visitElectronics(Electronics e);
}

// {{concreteElements}}
record Food(String name, int price) implements CartItem {
    @Override public void accept(CartVisitor v) { v.visitFood(this); } // {{doubleDispatch}} // @step:accept-food
}

record Clothing(String name, int price) implements CartItem {
    @Override public void accept(CartVisitor v) { v.visitClothing(this); } // @step:accept-clothing
}

record Electronics(String name, int price) implements CartItem {
    @Override public void accept(CartVisitor v) { v.visitElectronics(this); } // @step:accept-electronics
}

// {{concreteVisitor}}
class VatVisitor implements CartVisitor {
    double total = 0;
    @Override public void visitFood(Food f) { total += f.price() < 500 ? 0 : f.price() * 0.05; } // {{under500}} // @step:visit-food
    @Override public void visitClothing(Clothing c) { total += c.price() * 0.10; } // @step:visit-clothing
    @Override public void visitElectronics(Electronics e) { total += e.price() * 0.15; } // @step:visit-electronics
}

// {{objectStructure}}
record Cart(List<CartItem> items) {
    void checkout(CartVisitor v) {
        for (CartItem item : items) item.accept(v); // {{noTypeCheck}} // @step:loop
    }
}

// {{client}}
var cart = new Cart(List.of( // {{nusratCart}}
    new Food("chinigura rice", 600),
    new Clothing("panjabi", 2000),
    new Electronics("rice cooker", 3000)));
var vat = new VatVisitor();
cart.checkout(vat); // {{oneCall}} // @step:order
System.out.println(vat.total); // {{vatTotal}} // @step:total
`

const without = `
// {{withoutIntro}}
interface Item { double vat(); double discount(); } // {{everyClass}}

record Food(String name, int price) implements Item {
    public double vat() { return price < 500 ? 0 : price * 0.05; } // {{ruleInFood}} // @step:l1-vat-food
    public double discount() { return 0; } // {{editedForEid}} // @step:l1-disc-food
}
record Clothing(String name, int price) implements Item {
    public double vat() { return price * 0.10; } // @step:l1-vat-clothing
    public double discount() { return price * 0.10; } // {{editedAgain}} // @step:l1-disc-clothing
}
record Electronics(String name, int price) implements Item {
    public double vat() { return price * 0.15; } // @step:l1-vat-electronics
    public double discount() { return price * 0.05; } // @step:l1-disc-electronics
}

double checkout(List<Item> items) { // @step:l1-order-vat
    double vat = 0;
    for (Item item : items) vat += item.vat(); // {{askEach}} // @step:l1-sum-vat
    return vat; // @step:l1-total-vat
}
double eidSale(List<Item> items) { // {{newOperation}} // @step:l1-order-disc
    double off = 0;
    for (Item item : items) off += item.discount(); // @step:l1-sum-disc
    return off; // @step:l1-total-disc
}
// {{withoutNext}}
`

const withPattern = `
// {{withAdd}}
class EidDiscountVisitor implements CartVisitor { // {{newVisitor}} // @step:build-implements
    double total = 0;
    @Override public void visitFood(Food f) {} // {{noFoodOff}} // @step:build-visits,w-visit-food
    @Override public void visitClothing(Clothing c) { total += c.price() * 0.10; } // @step:build-visits,w-visit-clothing
    @Override public void visitElectronics(Electronics e) { total += e.price() * 0.05; } // @step:build-visits,w-visit-electronics
}

// {{oldUnchanged}}
record Food(String name, int price) implements CartItem { // @step:build-same
    public void accept(CartVisitor v) { v.visitFood(this); } // {{sameAccept}} // @step:w-accept-food
}
record Clothing(String name, int price) implements CartItem { // @step:build-same
    public void accept(CartVisitor v) { v.visitClothing(this); } // @step:w-accept-clothing
}
record Electronics(String name, int price) implements CartItem { // @step:build-same
    public void accept(CartVisitor v) { v.visitElectronics(this); } // @step:w-accept-electronics
}
record Cart(List<CartItem> items) { // @step:build-same
    void checkout(CartVisitor v) { for (CartItem item : items) item.accept(v); } // @step:w-loop
}
class VatVisitor implements CartVisitor { /* … */ } // {{vatSame}} // @step:build-same

var eid = new EidDiscountVisitor();
cart.checkout(eid); // {{sameCheckout}} // @step:w-order
System.out.println(eid.total); // {{eidTotal}} // @step:w-total
// {{withZero}}
// {{tradeOff}}
`

export const java: CodeSet = {
  main: { filename: 'CartVisitor.java', source: main },
  without: { filename: 'CartWithoutVisitor.java', source: without },
  with: { filename: 'EidDiscountVisitor.java', source: withPattern },
}
