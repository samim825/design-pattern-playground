import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.

const main = `<?php
// {{stateIface}}
interface TripState
{
    public function accept(Trip $trip): void;
    public function arrive(Trip $trip): void;
    public function start(Trip $trip): void;
    public function finish(Trip $trip): void;
    public function cancel(Trip $trip): void;
}

// {{context}}
final class Trip
{
    private TripState $state; // {{startsRequested}}
    public int $paid = 0;

    public function __construct(public readonly string $rider, public readonly int $fare) { $this->state = new Requested(); }
    public function setState(TripState $next): void { $this->state = $next; } // {{onlySwitch}} // @step:set-state
    public function charge(int $amount): void { $this->paid += $amount; } // {{riderPays}}
    public function accept(): void { $this->state->accept($this); } // {{delegates}} // @step:delegate-accept
    public function arrive(): void { $this->state->arrive($this); } // @step:delegate-arrive
    public function start(): void { $this->state->start($this); } // @step:delegate-start
    public function finish(): void { $this->state->finish($this); } // @step:delegate-finish
    public function cancel(): void { $this->state->cancel($this); } // @step:delegate-cancel
}

// {{baseState}}
abstract class BaseState implements TripState
{
    public function accept(Trip $trip): void { notNow('accept'); } // @step:refuse-accept
    public function arrive(Trip $trip): void { notNow('arrive'); } // @step:refuse-arrive
    public function start(Trip $trip): void { notNow('start'); } // @step:refuse-start
    public function finish(Trip $trip): void { notNow('finish'); } // @step:refuse-finish
    public function cancel(Trip $trip): void { notNow('cancel'); } // @step:refuse-cancel
}

// {{concreteStates}}
final class Requested extends BaseState
{
    public function accept(Trip $trip): void { $trip->setState(new Accepted()); } // @step:requested-accept
    public function cancel(Trip $trip): void { $trip->setState(new Cancelled()); } // {{freeCancel}} // @step:requested-cancel
}
final class Accepted extends BaseState
{
    public function arrive(Trip $trip): void { pingRider($trip->rider, 'Karim is here'); } // {{justPing}} // @step:accepted-arrive
    public function start(Trip $trip): void { $trip->setState(new OnTrip()); } // @step:accepted-start
    public function cancel(Trip $trip): void { $trip->charge(50); $trip->setState(new Cancelled()); } // {{lateFee}} // @step:accepted-cancel
}
final class OnTrip extends BaseState
{
    public function finish(Trip $trip): void { $trip->charge($trip->fare); $trip->setState(new Completed()); } // {{payFare}} // @step:ontrip-finish
}
final class Completed extends BaseState {} // {{allRefused}}
final class Cancelled extends BaseState {}

// {{client}}
$trip = new Trip('Nusrat', 180);
$trip->accept(); // {{karimAccepts}} // @step:press-accept
$trip->arrive(); // @step:press-arrive
$trip->start(); // @step:press-start
$trip->cancel(); // {{refusedNow}} // @step:press-cancel
$trip->finish(); // {{paysFare}} // @step:press-finish
`

const without = `<?php
// {{withoutIntro}}
final class Trip
{
    public string $status = 'requested'; // {{statusString}} // @step:l1-status
    public string $driver = ''; public int $paid = 0;

    public function accept(string $driver): void
    {
        if ($this->status !== 'requested') return; // {{checkHere}} // @step:l1-accept
        $this->driver = $driver; $this->status = 'accepted'; // @step:l1-accept
    }
    public function start(): void
    {
        if ($this->status === 'accepted') $this->status = 'onTrip'; // {{checkAgain}} // @step:l1-start
    }
    public function finish(): void { $this->paid += 180; $this->status = 'completed'; } // {{forgotCheck}} // @step:l1-finish
    public function cancel(): void
    {
        if ($this->status === 'requested') $this->status = 'cancelled'; // @step:l1-cancel
        elseif ($this->status === 'accepted') { $this->paid += 50; $this->status = 'cancelled'; } // {{feeBranch}} // @step:l1-cancel-fee
        // {{onTripMissing}}
    }
}

$trip->accept('Karim'); // {{everyPress}} // @step:l1-press
// {{withoutNext}}
`

const withPattern = `<?php
// {{withAdd}}
final class WaitingForRider extends BaseState // {{newClass}} // @step:build-iface
{
    private readonly int $since;
    public function __construct() { $this->since = time(); }

    public function start(Trip $trip): void // @step:build-iface
    {
        if (minutesSince($this->since) > 5) $trip->charge(20); // {{waitCharge}} // @step:w-wait
        $trip->setState(new OnTrip()); // @step:w-start
    }
    public function cancel(Trip $trip): void { $trip->charge(70); $trip->setState(new Cancelled()); } // {{noShow}} // @step:w-cancel
}

final class Accepted extends BaseState
{
    public function arrive(Trip $trip): void { $trip->setState(new WaitingForRider()); } // {{oneLine}} // @step:build-edit,w-arrive
    // {{restSame}}
}
final class Trip { /* … */ } // {{tripSame}} // @step:build-same,w-trip
final class OnTrip extends BaseState { /* … */ } // {{othersSame}} // @step:build-same,w-other

$trip->arrive(); // {{karimArrives}} // @step:w-press-arrive
$trip->start(); // @step:w-press-start
$trip->cancel(); // @step:w-press-cancel
$trip->finish(); // @step:w-press-finish
// {{withOneLine}}
`

export const php: CodeSet = {
  main: { filename: 'Trip.php', source: main },
  without: { filename: 'TripWithoutState.php', source: without },
  with: { filename: 'WaitingForRider.php', source: withPattern },
}
