import type { CodeSet } from '@/types/pattern'

/*
 * Conventions (see CLAUDE.md):
 *   // {{key}}        → translated comment from content.<lang>.ts → codeComments[key]
 *   // @step:a,b      → this line lights up while visual step a or b runs (stripped on display)
 * notNow(), pingRider() and minutesSince() are left undeclared to keep the snippets small.
 */

const main = `
// {{stateIface}}
interface TripState {
  accept(trip: Trip): void;
  arrive(trip: Trip): void;
  start(trip: Trip): void;
  finish(trip: Trip): void;
  cancel(trip: Trip): void;
}

// {{context}}
class Trip {
  private state: TripState = new Requested(); // {{startsRequested}}
  paid = 0;
  constructor(readonly rider: string, readonly fare: number) {}

  setState(next: TripState): void { this.state = next; } // {{onlySwitch}} // @step:set-state
  charge(amount: number): void { this.paid += amount; } // {{riderPays}}
  accept(): void { this.state.accept(this); } // {{delegates}} // @step:delegate-accept
  arrive(): void { this.state.arrive(this); } // @step:delegate-arrive
  start(): void { this.state.start(this); } // @step:delegate-start
  finish(): void { this.state.finish(this); } // @step:delegate-finish
  cancel(): void { this.state.cancel(this); } // @step:delegate-cancel
}

// {{baseState}}
abstract class BaseState implements TripState {
  accept(trip: Trip): void { notNow('accept'); } // @step:refuse-accept
  arrive(trip: Trip): void { notNow('arrive'); } // @step:refuse-arrive
  start(trip: Trip): void { notNow('start'); } // @step:refuse-start
  finish(trip: Trip): void { notNow('finish'); } // @step:refuse-finish
  cancel(trip: Trip): void { notNow('cancel'); } // @step:refuse-cancel
}

// {{concreteStates}}
class Requested extends BaseState {
  accept(trip: Trip): void { trip.setState(new Accepted()); } // @step:requested-accept
  cancel(trip: Trip): void { trip.setState(new Cancelled()); } // {{freeCancel}} // @step:requested-cancel
}
class Accepted extends BaseState {
  arrive(trip: Trip): void { pingRider(trip.rider, 'Karim is here'); } // {{justPing}} // @step:accepted-arrive
  start(trip: Trip): void { trip.setState(new OnTrip()); } // @step:accepted-start
  cancel(trip: Trip): void { trip.charge(50); trip.setState(new Cancelled()); } // {{lateFee}} // @step:accepted-cancel
}
class OnTrip extends BaseState {
  finish(trip: Trip): void { trip.charge(trip.fare); trip.setState(new Completed()); } // {{payFare}} // @step:ontrip-finish
}
class Completed extends BaseState {} // {{allRefused}}
class Cancelled extends BaseState {}

// {{client}}
const trip = new Trip('Nusrat', 180);
trip.accept(); // {{karimAccepts}} // @step:press-accept
trip.arrive(); // @step:press-arrive
trip.start(); // @step:press-start
trip.cancel(); // {{refusedNow}} // @step:press-cancel
trip.finish(); // {{paysFare}} // @step:press-finish
`

const without = `
// {{withoutIntro}}
class Trip {
  status = 'requested'; // {{statusString}} // @step:l1-status
  driver = ''; paid = 0;

  accept(driver: string): void {
    if (this.status !== 'requested') return; // {{checkHere}} // @step:l1-accept
    this.driver = driver; this.status = 'accepted'; // @step:l1-accept
  }
  start(): void {
    if (this.status === 'accepted') this.status = 'onTrip'; // {{checkAgain}} // @step:l1-start
  }
  finish(): void {
    this.paid += 180; this.status = 'completed'; // {{forgotCheck}} // @step:l1-finish
  }
  cancel(): void {
    if (this.status === 'requested') this.status = 'cancelled'; // @step:l1-cancel
    else if (this.status === 'accepted') { this.paid += 50; this.status = 'cancelled'; } // {{feeBranch}} // @step:l1-cancel-fee
    // {{onTripMissing}}
  }
}

trip.accept('Karim'); // {{everyPress}} // @step:l1-press
// {{withoutNext}}
`

const withPattern = `
// {{withAdd}}
class WaitingForRider extends BaseState { // {{newClass}} // @step:build-iface
  private readonly since = Date.now();

  start(trip: Trip): void { // @step:build-iface
    if (minutesSince(this.since) > 5) trip.charge(20); // {{waitCharge}} // @step:w-wait
    trip.setState(new OnTrip()); // @step:w-start
  }
  cancel(trip: Trip): void {
    trip.charge(70); trip.setState(new Cancelled()); // {{noShow}} // @step:w-cancel
  }
}

class Accepted extends BaseState {
  arrive(trip: Trip): void { trip.setState(new WaitingForRider()); } // {{oneLine}} // @step:build-edit,w-arrive
  // {{restSame}}
}
class Trip { /* … */ } // {{tripSame}} // @step:build-same,w-trip
class OnTrip extends BaseState { /* … */ } // {{othersSame}} // @step:build-same,w-other

trip.arrive(); // {{karimArrives}} // @step:w-press-arrive
trip.start(); // @step:w-press-start
trip.cancel(); // @step:w-press-cancel
trip.finish(); // @step:w-press-finish
// {{withOneLine}}
`

export const ts: CodeSet = {
  main: { filename: 'trip.ts', source: main },
  without: { filename: 'trip-without-state.ts', source: without },
  with: { filename: 'waiting-for-rider.ts', source: withPattern },
}
