import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.

const main = `<?php
// {{elementIface}}
interface CartItem
{
    public function accept(CartVisitor $v): void;
}

// {{visitorIface}}
interface CartVisitor
{
    public function visitFood(Food $f): void;
    public function visitClothing(Clothing $c): void;
    public function visitElectronics(Electronics $e): void;
}

// {{concreteElements}}
final readonly class Food implements CartItem
{
    public function __construct(public string $name, public int $price) {}
    public function accept(CartVisitor $v): void { $v->visitFood($this); } // {{doubleDispatch}} // @step:accept-food
}

final readonly class Clothing implements CartItem
{
    public function __construct(public string $name, public int $price) {}
    public function accept(CartVisitor $v): void { $v->visitClothing($this); } // @step:accept-clothing
}

final readonly class Electronics implements CartItem
{
    public function __construct(public string $name, public int $price) {}
    public function accept(CartVisitor $v): void { $v->visitElectronics($this); } // @step:accept-electronics
}

// {{concreteVisitor}}
final class VatVisitor implements CartVisitor
{
    public float $total = 0;
    public function visitFood(Food $f): void { $this->total += $f->price < 500 ? 0 : $f->price * 0.05; } // {{under500}} // @step:visit-food
    public function visitClothing(Clothing $c): void { $this->total += $c->price * 0.10; } // @step:visit-clothing
    public function visitElectronics(Electronics $e): void { $this->total += $e->price * 0.15; } // @step:visit-electronics
}

// {{objectStructure}}
final readonly class Cart
{
    public function __construct(private array $items) {}

    public function checkout(CartVisitor $v): void
    {
        foreach ($this->items as $item) {
            $item->accept($v); // {{noTypeCheck}} // @step:loop
        }
    }
}

// {{client}}
$cart = new Cart([ // {{nusratCart}}
    new Food('chinigura rice', 600),
    new Clothing('panjabi', 2000),
    new Electronics('rice cooker', 3000),
]);
$vat = new VatVisitor();
$cart->checkout($vat); // {{oneCall}} // @step:order
echo $vat->total; // {{vatTotal}} // @step:total
`

const without = `<?php
// {{withoutIntro}}
interface Item { public function vat(): float; public function discount(): float; } // {{everyClass}}

final readonly class Food implements Item
{
    public function __construct(public string $name, public int $price) {}
    public function vat(): float { return $this->price < 500 ? 0 : $this->price * 0.05; } // {{ruleInFood}} // @step:l1-vat-food
    public function discount(): float { return 0; } // {{editedForEid}} // @step:l1-disc-food
}
final readonly class Clothing implements Item
{
    public function __construct(public string $name, public int $price) {}
    public function vat(): float { return $this->price * 0.10; } // @step:l1-vat-clothing
    public function discount(): float { return $this->price * 0.10; } // {{editedAgain}} // @step:l1-disc-clothing
}
final readonly class Electronics implements Item
{
    public function __construct(public string $name, public int $price) {}
    public function vat(): float { return $this->price * 0.15; } // @step:l1-vat-electronics
    public function discount(): float { return $this->price * 0.05; } // @step:l1-disc-electronics
}

function checkout(array $items): float // @step:l1-order-vat
{
    return array_sum(array_map(fn (Item $item) => $item->vat(), $items)); // {{askEach}} // @step:l1-sum-vat,l1-total-vat
}
function eidSale(array $items): float // {{newOperation}} // @step:l1-order-disc
{
    return array_sum(array_map(fn (Item $item) => $item->discount(), $items)); // @step:l1-sum-disc,l1-total-disc
}
// {{withoutNext}}
`

const withPattern = `<?php
// {{withAdd}}
final class EidDiscountVisitor implements CartVisitor // {{newVisitor}} // @step:build-implements
{
    public float $total = 0;
    public function visitFood(Food $f): void {} // {{noFoodOff}} // @step:build-visits,w-visit-food
    public function visitClothing(Clothing $c): void { $this->total += $c->price * 0.10; } // @step:build-visits,w-visit-clothing
    public function visitElectronics(Electronics $e): void { $this->total += $e->price * 0.05; } // @step:build-visits,w-visit-electronics
}

// {{oldUnchanged}}
final readonly class Food implements CartItem // @step:build-same
{
    public function accept(CartVisitor $v): void { $v->visitFood($this); } // {{sameAccept}} // @step:w-accept-food
}
final readonly class Clothing implements CartItem // @step:build-same
{
    public function accept(CartVisitor $v): void { $v->visitClothing($this); } // @step:w-accept-clothing
}
final readonly class Electronics implements CartItem // @step:build-same
{
    public function accept(CartVisitor $v): void { $v->visitElectronics($this); } // @step:w-accept-electronics
}
final readonly class Cart // @step:build-same
{
    public function checkout(CartVisitor $v): void { foreach ($this->items as $item) { $item->accept($v); } } // @step:w-loop
}
final class VatVisitor implements CartVisitor { /* … */ } // {{vatSame}} // @step:build-same

$eid = new EidDiscountVisitor();
$cart->checkout($eid); // {{sameCheckout}} // @step:w-order
echo $eid->total; // {{eidTotal}} // @step:w-total
// {{withZero}}
// {{tradeOff}}
`

export const php: CodeSet = {
  main: { filename: 'CartVisitor.php', source: main },
  without: { filename: 'CartWithoutVisitor.php', source: without },
  with: { filename: 'EidDiscountVisitor.php', source: withPattern },
}
