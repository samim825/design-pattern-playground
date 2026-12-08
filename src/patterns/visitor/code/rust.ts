import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.
// Rust: the classic double dispatch with traits (CartItem::accept calls CartVisitor::visit_food…). Idiomatic
// Rust often uses an enum + match instead; the trait version keeps the item types open, as in the other languages.

const main = `
// {{elementIface}}
trait CartItem {
    fn accept(&self, v: &mut dyn CartVisitor);
}

// {{visitorIface}}
trait CartVisitor {
    fn visit_food(&mut self, f: &Food);
    fn visit_clothing(&mut self, c: &Clothing);
    fn visit_electronics(&mut self, e: &Electronics);
}

// {{concreteElements}}
struct Food { name: String, price: f64 }
struct Clothing { name: String, price: f64 }
struct Electronics { name: String, price: f64 }

impl CartItem for Food {
    fn accept(&self, v: &mut dyn CartVisitor) { v.visit_food(self); } // {{doubleDispatch}} // @step:accept-food
}
impl CartItem for Clothing {
    fn accept(&self, v: &mut dyn CartVisitor) { v.visit_clothing(self); } // @step:accept-clothing
}
impl CartItem for Electronics {
    fn accept(&self, v: &mut dyn CartVisitor) { v.visit_electronics(self); } // @step:accept-electronics
}

// {{concreteVisitor}}
#[derive(Default)]
struct VatVisitor { total: f64 }

impl CartVisitor for VatVisitor {
    fn visit_food(&mut self, f: &Food) { if f.price >= 500.0 { self.total += f.price * 0.05; } } // {{under500}} // @step:visit-food
    fn visit_clothing(&mut self, c: &Clothing) { self.total += c.price * 0.10; } // @step:visit-clothing
    fn visit_electronics(&mut self, e: &Electronics) { self.total += e.price * 0.15; } // @step:visit-electronics
}

// {{objectStructure}}
struct Cart { items: Vec<Box<dyn CartItem>> }

impl Cart {
    fn checkout(&self, v: &mut dyn CartVisitor) {
        for item in &self.items { item.accept(v); } // {{noTypeCheck}} // @step:loop
    }
}

// {{client}}
let cart = Cart { items: vec![ // {{nusratCart}}
    Box::new(Food { name: "chinigura rice".into(), price: 600.0 }),
    Box::new(Clothing { name: "panjabi".into(), price: 2000.0 }),
    Box::new(Electronics { name: "rice cooker".into(), price: 3000.0 }),
] };
let mut vat = VatVisitor::default();
cart.checkout(&mut vat); // {{oneCall}} // @step:order
println!("{}", vat.total); // {{vatTotal}} // @step:total
`

const without = `
// {{withoutIntro}}
trait Item { fn vat(&self) -> f64; fn discount(&self) -> f64; } // {{everyClass}}

impl Item for Food {
    fn vat(&self) -> f64 { if self.price < 500.0 { 0.0 } else { self.price * 0.05 } } // {{ruleInFood}} // @step:l1-vat-food
    fn discount(&self) -> f64 { 0.0 } // {{editedForEid}} // @step:l1-disc-food
}
impl Item for Clothing {
    fn vat(&self) -> f64 { self.price * 0.10 } // @step:l1-vat-clothing
    fn discount(&self) -> f64 { self.price * 0.10 } // {{editedAgain}} // @step:l1-disc-clothing
}
impl Item for Electronics {
    fn vat(&self) -> f64 { self.price * 0.15 } // @step:l1-vat-electronics
    fn discount(&self) -> f64 { self.price * 0.05 } // @step:l1-disc-electronics
}

fn checkout(items: &[Box<dyn Item>]) -> f64 { // @step:l1-order-vat
    items.iter().map(|item| item.vat()).sum() // {{askEach}} // @step:l1-sum-vat,l1-total-vat
}
fn eid_sale(items: &[Box<dyn Item>]) -> f64 { // {{newOperation}} // @step:l1-order-disc
    items.iter().map(|item| item.discount()).sum() // @step:l1-sum-disc,l1-total-disc
}
// {{withoutNext}}
`

const withPattern = `
// {{withAdd}}
#[derive(Default)]
struct EidDiscountVisitor { total: f64 } // {{newVisitor}} // @step:build-implements

impl CartVisitor for EidDiscountVisitor { // @step:build-implements
    fn visit_food(&mut self, _f: &Food) {} // {{noFoodOff}} // @step:build-visits,w-visit-food
    fn visit_clothing(&mut self, c: &Clothing) { self.total += c.price * 0.10; } // @step:build-visits,w-visit-clothing
    fn visit_electronics(&mut self, e: &Electronics) { self.total += e.price * 0.05; } // @step:build-visits,w-visit-electronics
}

// {{oldUnchanged}}
impl CartItem for Food { // @step:build-same
    fn accept(&self, v: &mut dyn CartVisitor) { v.visit_food(self); } // {{sameAccept}} // @step:w-accept-food
}
impl CartItem for Clothing { // @step:build-same
    fn accept(&self, v: &mut dyn CartVisitor) { v.visit_clothing(self); } // @step:w-accept-clothing
}
impl CartItem for Electronics { // @step:build-same
    fn accept(&self, v: &mut dyn CartVisitor) { v.visit_electronics(self); } // @step:w-accept-electronics
}
impl Cart { // @step:build-same
    fn checkout(&self, v: &mut dyn CartVisitor) { for item in &self.items { item.accept(v); } } // @step:w-loop
}
impl CartVisitor for VatVisitor { /* … */ } // {{vatSame}} // @step:build-same

let mut eid = EidDiscountVisitor::default();
cart.checkout(&mut eid); // {{sameCheckout}} // @step:w-order
println!("{}", eid.total); // {{eidTotal}} // @step:w-total
// {{withZero}}
// {{tradeOff}}
`

export const rust: CodeSet = {
  main: { filename: 'cart_visitor.rs', source: main },
  without: { filename: 'cart_without_visitor.rs', source: without },
  with: { filename: 'eid_discount_visitor.rs', source: withPattern },
}
