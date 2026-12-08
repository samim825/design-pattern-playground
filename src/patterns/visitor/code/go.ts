import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.
// Go: no classes and no method overloading, so each visit method has its own name and every item type
// gets a one-line Accept(). Go code often uses a type switch instead; the interface version shown here
// keeps the compiler check that every visitor handles every item type. The items embed a shared Item.

const main = `
// {{elementIface}}
type CartItem interface {
    Accept(v CartVisitor)
}

// {{visitorIface}}
type CartVisitor interface {
    VisitFood(f Food)
    VisitClothing(c Clothing)
    VisitElectronics(e Electronics)
}

// {{concreteElements}}
type Item struct {
    Name  string
    Price float64
}
type Food struct{ Item }
type Clothing struct{ Item }
type Electronics struct{ Item }

func (f Food) Accept(v CartVisitor)        { v.VisitFood(f) } // {{doubleDispatch}} // @step:accept-food
func (c Clothing) Accept(v CartVisitor)    { v.VisitClothing(c) } // @step:accept-clothing
func (e Electronics) Accept(v CartVisitor) { v.VisitElectronics(e) } // @step:accept-electronics

// {{concreteVisitor}}
type VatVisitor struct{ Total float64 }

func (v *VatVisitor) VisitFood(f Food) {
    if f.Price >= 500 { // {{under500}} // @step:visit-food
        v.Total += f.Price * 0.05 // @step:visit-food
    }
}
func (v *VatVisitor) VisitClothing(c Clothing)       { v.Total += c.Price * 0.10 } // @step:visit-clothing
func (v *VatVisitor) VisitElectronics(e Electronics) { v.Total += e.Price * 0.15 } // @step:visit-electronics

// {{objectStructure}}
type Cart struct{ Items []CartItem }

func (c Cart) Checkout(v CartVisitor) {
    for _, item := range c.Items {
        item.Accept(v) // {{noTypeCheck}} // @step:loop
    }
}

// {{client}}
cart := Cart{Items: []CartItem{ // {{nusratCart}}
    Food{Item{"chinigura rice", 600}},
    Clothing{Item{"panjabi", 2000}},
    Electronics{Item{"rice cooker", 3000}},
}}
vat := &VatVisitor{}
cart.Checkout(vat) // {{oneCall}} // @step:order
fmt.Println(vat.Total) // {{vatTotal}} // @step:total
`

const without = `
// {{withoutIntro}}
type Item interface { // {{everyClass}}
    Vat() float64
    Discount() float64
}

func (f Food) Vat() float64 { // {{ruleInFood}} // @step:l1-vat-food
    if f.Price < 500 { return 0 } // @step:l1-vat-food
    return f.Price * 0.05 // @step:l1-vat-food
}
func (f Food) Discount() float64        { return 0 } // {{editedForEid}} // @step:l1-disc-food
func (c Clothing) Vat() float64         { return c.Price * 0.10 } // @step:l1-vat-clothing
func (c Clothing) Discount() float64    { return c.Price * 0.10 } // {{editedAgain}} // @step:l1-disc-clothing
func (e Electronics) Vat() float64      { return e.Price * 0.15 } // @step:l1-vat-electronics
func (e Electronics) Discount() float64 { return e.Price * 0.05 } // @step:l1-disc-electronics

func Checkout(items []Item) (vat float64) { // @step:l1-order-vat
    for _, item := range items {
        vat += item.Vat() // {{askEach}} // @step:l1-sum-vat
    }
    return vat // @step:l1-total-vat
}
func EidSale(items []Item) (off float64) { // {{newOperation}} // @step:l1-order-disc
    for _, item := range items {
        off += item.Discount() // @step:l1-sum-disc
    }
    return off // @step:l1-total-disc
}
// {{withoutNext}}
`

const withPattern = `
// {{withAdd}}
type EidDiscountVisitor struct{ Total float64 } // {{newVisitor}} // @step:build-implements

func (v *EidDiscountVisitor) VisitFood(f Food)               {} // {{noFoodOff}} // @step:build-visits,w-visit-food
func (v *EidDiscountVisitor) VisitClothing(c Clothing)       { v.Total += c.Price * 0.10 } // @step:build-visits,w-visit-clothing
func (v *EidDiscountVisitor) VisitElectronics(e Electronics) { v.Total += e.Price * 0.05 } // @step:build-visits,w-visit-electronics

// {{oldUnchanged}}
func (f Food) Accept(v CartVisitor)        { v.VisitFood(f) } // {{sameAccept}} // @step:build-same,w-accept-food
func (c Clothing) Accept(v CartVisitor)    { v.VisitClothing(c) } // @step:build-same,w-accept-clothing
func (e Electronics) Accept(v CartVisitor) { v.VisitElectronics(e) } // @step:build-same,w-accept-electronics
func (c Cart) Checkout(v CartVisitor) { // @step:build-same
    for _, item := range c.Items {
        item.Accept(v) // @step:w-loop
    }
}
type VatVisitor struct{ Total float64 } // {{vatSame}} // @step:build-same

eid := &EidDiscountVisitor{}
cart.Checkout(eid) // {{sameCheckout}} // @step:w-order
fmt.Println(eid.Total) // {{eidTotal}} // @step:w-total
// {{withZero}}
// {{tradeOff}}
`

export const go: CodeSet = {
  main: { filename: 'cart_visitor.go', source: main },
  without: { filename: 'cart_without_visitor.go', source: without },
  with: { filename: 'eid_discount_visitor.go', source: withPattern },
}
