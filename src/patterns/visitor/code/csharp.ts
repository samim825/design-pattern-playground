import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.

const main = `
// {{elementIface}}
public interface ICartItem
{
    void Accept(ICartVisitor v);
}

// {{visitorIface}}
public interface ICartVisitor
{
    void VisitFood(Food f);
    void VisitClothing(Clothing c);
    void VisitElectronics(Electronics e);
}

// {{concreteElements}}
public record Food(string Name, decimal Price) : ICartItem
{
    public void Accept(ICartVisitor v) => v.VisitFood(this); // {{doubleDispatch}} // @step:accept-food
}

public record Clothing(string Name, decimal Price) : ICartItem
{
    public void Accept(ICartVisitor v) => v.VisitClothing(this); // @step:accept-clothing
}

public record Electronics(string Name, decimal Price) : ICartItem
{
    public void Accept(ICartVisitor v) => v.VisitElectronics(this); // @step:accept-electronics
}

// {{concreteVisitor}}
public class VatVisitor : ICartVisitor
{
    public decimal Total { get; private set; }
    public void VisitFood(Food f) => Total += f.Price < 500 ? 0 : f.Price * 0.05m; // {{under500}} // @step:visit-food
    public void VisitClothing(Clothing c) => Total += c.Price * 0.10m; // @step:visit-clothing
    public void VisitElectronics(Electronics e) => Total += e.Price * 0.15m; // @step:visit-electronics
}

// {{objectStructure}}
public class Cart(List<ICartItem> items)
{
    public void Checkout(ICartVisitor v)
    {
        foreach (var item in items) item.Accept(v); // {{noTypeCheck}} // @step:loop
    }
}

// {{client}}
var cart = new Cart([ // {{nusratCart}}
    new Food("chinigura rice", 600),
    new Clothing("panjabi", 2000),
    new Electronics("rice cooker", 3000)]);
var vat = new VatVisitor();
cart.Checkout(vat); // {{oneCall}} // @step:order
Console.WriteLine(vat.Total); // {{vatTotal}} // @step:total
`

const without = `
// {{withoutIntro}}
public interface IItem { decimal Vat(); decimal Discount(); } // {{everyClass}}

public record Food(string Name, decimal Price) : IItem
{
    public decimal Vat() => Price < 500 ? 0 : Price * 0.05m; // {{ruleInFood}} // @step:l1-vat-food
    public decimal Discount() => 0; // {{editedForEid}} // @step:l1-disc-food
}
public record Clothing(string Name, decimal Price) : IItem
{
    public decimal Vat() => Price * 0.10m; // @step:l1-vat-clothing
    public decimal Discount() => Price * 0.10m; // {{editedAgain}} // @step:l1-disc-clothing
}
public record Electronics(string Name, decimal Price) : IItem
{
    public decimal Vat() => Price * 0.15m; // @step:l1-vat-electronics
    public decimal Discount() => Price * 0.05m; // @step:l1-disc-electronics
}

decimal Checkout(List<IItem> items) // @step:l1-order-vat
{
    return items.Sum(item => item.Vat()); // {{askEach}} // @step:l1-sum-vat,l1-total-vat
}
decimal EidSale(List<IItem> items) // {{newOperation}} // @step:l1-order-disc
{
    return items.Sum(item => item.Discount()); // @step:l1-sum-disc,l1-total-disc
}
// {{withoutNext}}
`

const withPattern = `
// {{withAdd}}
public class EidDiscountVisitor : ICartVisitor // {{newVisitor}} // @step:build-implements
{
    public decimal Total { get; private set; }
    public void VisitFood(Food f) { } // {{noFoodOff}} // @step:build-visits,w-visit-food
    public void VisitClothing(Clothing c) => Total += c.Price * 0.10m; // @step:build-visits,w-visit-clothing
    public void VisitElectronics(Electronics e) => Total += e.Price * 0.05m; // @step:build-visits,w-visit-electronics
}

// {{oldUnchanged}}
public record Food(string Name, decimal Price) : ICartItem // @step:build-same
{
    public void Accept(ICartVisitor v) => v.VisitFood(this); // {{sameAccept}} // @step:w-accept-food
}
public record Clothing(string Name, decimal Price) : ICartItem // @step:build-same
{
    public void Accept(ICartVisitor v) => v.VisitClothing(this); // @step:w-accept-clothing
}
public record Electronics(string Name, decimal Price) : ICartItem // @step:build-same
{
    public void Accept(ICartVisitor v) => v.VisitElectronics(this); // @step:w-accept-electronics
}
public class Cart(List<ICartItem> items) // @step:build-same
{
    public void Checkout(ICartVisitor v) { foreach (var item in items) item.Accept(v); } // @step:w-loop
}
public class VatVisitor : ICartVisitor { /* … */ } // {{vatSame}} // @step:build-same

var eid = new EidDiscountVisitor();
cart.Checkout(eid); // {{sameCheckout}} // @step:w-order
Console.WriteLine(eid.Total); // {{eidTotal}} // @step:w-total
// {{withZero}}
// {{tradeOff}}
`

export const csharp: CodeSet = {
  main: { filename: 'CartVisitor.cs', source: main },
  without: { filename: 'CartWithoutVisitor.cs', source: without },
  with: { filename: 'EidDiscountVisitor.cs', source: withPattern },
}
