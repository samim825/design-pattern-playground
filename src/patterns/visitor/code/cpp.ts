import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.
// C++: the visitor interface needs the item types forward-declared; the items share name and price in the
// CartItem base and inherit its constructor.

const main = `
struct Food; struct Clothing; struct Electronics;

// {{visitorIface}}
class CartVisitor {
public:
    virtual ~CartVisitor() = default;
    virtual void visitFood(const Food& f) = 0;
    virtual void visitClothing(const Clothing& c) = 0;
    virtual void visitElectronics(const Electronics& e) = 0;
};

// {{elementIface}}
struct CartItem {
    std::string name;
    double price;
    CartItem(std::string n, double p) : name(std::move(n)), price(p) {}
    virtual ~CartItem() = default;
    virtual void accept(CartVisitor& v) const = 0;
};

// {{concreteElements}}
struct Food : CartItem {
    using CartItem::CartItem;
    void accept(CartVisitor& v) const override { v.visitFood(*this); } // {{doubleDispatch}} // @step:accept-food
};
struct Clothing : CartItem {
    using CartItem::CartItem;
    void accept(CartVisitor& v) const override { v.visitClothing(*this); } // @step:accept-clothing
};
struct Electronics : CartItem {
    using CartItem::CartItem;
    void accept(CartVisitor& v) const override { v.visitElectronics(*this); } // @step:accept-electronics
};

// {{concreteVisitor}}
class VatVisitor : public CartVisitor {
public:
    double total = 0;
    void visitFood(const Food& f) override { total += f.price < 500 ? 0 : f.price * 0.05; } // {{under500}} // @step:visit-food
    void visitClothing(const Clothing& c) override { total += c.price * 0.10; } // @step:visit-clothing
    void visitElectronics(const Electronics& e) override { total += e.price * 0.15; } // @step:visit-electronics
};

// {{objectStructure}}
struct Cart {
    std::vector<std::unique_ptr<CartItem>> items;
    void checkout(CartVisitor& v) const {
        for (const auto& item : items) item->accept(v); // {{noTypeCheck}} // @step:loop
    }
};

// {{client}}
Cart cart; // {{nusratCart}}
cart.items.push_back(std::make_unique<Food>("chinigura rice", 600));
cart.items.push_back(std::make_unique<Clothing>("panjabi", 2000));
cart.items.push_back(std::make_unique<Electronics>("rice cooker", 3000));
VatVisitor vat;
cart.checkout(vat); // {{oneCall}} // @step:order
std::cout << vat.total; // {{vatTotal}} // @step:total
`

const without = `
// {{withoutIntro}}
struct Item { // {{everyClass}}
    std::string name; double price;
    virtual double vat() const = 0;
    virtual double discount() const = 0;
};
struct Food : Item {
    double vat() const override { return price < 500 ? 0 : price * 0.05; } // {{ruleInFood}} // @step:l1-vat-food
    double discount() const override { return 0; } // {{editedForEid}} // @step:l1-disc-food
};
struct Clothing : Item {
    double vat() const override { return price * 0.10; } // @step:l1-vat-clothing
    double discount() const override { return price * 0.10; } // {{editedAgain}} // @step:l1-disc-clothing
};
struct Electronics : Item {
    double vat() const override { return price * 0.15; } // @step:l1-vat-electronics
    double discount() const override { return price * 0.05; } // @step:l1-disc-electronics
};

double checkout(const std::vector<Item*>& items) { // @step:l1-order-vat
    double vat = 0;
    for (const Item* item : items) vat += item->vat(); // {{askEach}} // @step:l1-sum-vat
    return vat; // @step:l1-total-vat
}
double eidSale(const std::vector<Item*>& items) { // {{newOperation}} // @step:l1-order-disc
    double off = 0;
    for (const Item* item : items) off += item->discount(); // @step:l1-sum-disc
    return off; // @step:l1-total-disc
}
// {{withoutNext}}
`

const withPattern = `
// {{withAdd}}
class EidDiscountVisitor : public CartVisitor { // {{newVisitor}} // @step:build-implements
public:
    double total = 0;
    void visitFood(const Food&) override {} // {{noFoodOff}} // @step:build-visits,w-visit-food
    void visitClothing(const Clothing& c) override { total += c.price * 0.10; } // @step:build-visits,w-visit-clothing
    void visitElectronics(const Electronics& e) override { total += e.price * 0.05; } // @step:build-visits,w-visit-electronics
};

// {{oldUnchanged}}
struct Food : CartItem { // @step:build-same
    void accept(CartVisitor& v) const override { v.visitFood(*this); } // {{sameAccept}} // @step:w-accept-food
};
struct Clothing : CartItem { // @step:build-same
    void accept(CartVisitor& v) const override { v.visitClothing(*this); } // @step:w-accept-clothing
};
struct Electronics : CartItem { // @step:build-same
    void accept(CartVisitor& v) const override { v.visitElectronics(*this); } // @step:w-accept-electronics
};
void Cart::checkout(CartVisitor& v) const { // @step:build-same
    for (const auto& item : items) item->accept(v); // @step:w-loop
}
class VatVisitor : public CartVisitor { /* … */ }; // {{vatSame}} // @step:build-same

EidDiscountVisitor eid;
cart.checkout(eid); // {{sameCheckout}} // @step:w-order
std::cout << eid.total; // {{eidTotal}} // @step:w-total
// {{withZero}}
// {{tradeOff}}
`

export const cpp: CodeSet = {
  main: { filename: 'cart_visitor.cpp', source: main },
  without: { filename: 'cart_without_visitor.cpp', source: without },
  with: { filename: 'eid_discount_visitor.cpp', source: withPattern },
}
