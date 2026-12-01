import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.

const main = `
// {{stateIface}}
interface TripState {
    void accept(Trip trip);
    void arrive(Trip trip);
    void start(Trip trip);
    void finish(Trip trip);
    void cancel(Trip trip);
}

// {{context}}
class Trip {
    private TripState state = new Requested(); // {{startsRequested}}
    final String rider; final int fare; int paid = 0;
    Trip(String rider, int fare) { this.rider = rider; this.fare = fare; }

    void setState(TripState next) { this.state = next; } // {{onlySwitch}} // @step:set-state
    void charge(int amount) { this.paid += amount; } // {{riderPays}}
    void accept() { state.accept(this); } // {{delegates}} // @step:delegate-accept
    void arrive() { state.arrive(this); } // @step:delegate-arrive
    void start() { state.start(this); } // @step:delegate-start
    void finish() { state.finish(this); } // @step:delegate-finish
    void cancel() { state.cancel(this); } // @step:delegate-cancel
}

// {{baseState}}
abstract class BaseState implements TripState {
    public void accept(Trip trip) { notNow("accept"); } // @step:refuse-accept
    public void arrive(Trip trip) { notNow("arrive"); } // @step:refuse-arrive
    public void start(Trip trip) { notNow("start"); } // @step:refuse-start
    public void finish(Trip trip) { notNow("finish"); } // @step:refuse-finish
    public void cancel(Trip trip) { notNow("cancel"); } // @step:refuse-cancel
}

// {{concreteStates}}
class Requested extends BaseState {
    @Override public void accept(Trip trip) { trip.setState(new Accepted()); } // @step:requested-accept
    @Override public void cancel(Trip trip) { trip.setState(new Cancelled()); } // {{freeCancel}} // @step:requested-cancel
}
class Accepted extends BaseState {
    @Override public void arrive(Trip trip) { pingRider(trip.rider, "Karim is here"); } // {{justPing}} // @step:accepted-arrive
    @Override public void start(Trip trip) { trip.setState(new OnTrip()); } // @step:accepted-start
    @Override public void cancel(Trip trip) { trip.charge(50); trip.setState(new Cancelled()); } // {{lateFee}} // @step:accepted-cancel
}
class OnTrip extends BaseState {
    @Override public void finish(Trip trip) { trip.charge(trip.fare); trip.setState(new Completed()); } // {{payFare}} // @step:ontrip-finish
}
class Completed extends BaseState {} // {{allRefused}}
class Cancelled extends BaseState {}

// {{client}}
var trip = new Trip("Nusrat", 180);
trip.accept(); // {{karimAccepts}} // @step:press-accept
trip.arrive(); // @step:press-arrive
trip.start(); // @step:press-start
trip.cancel(); // {{refusedNow}} // @step:press-cancel
trip.finish(); // {{paysFare}} // @step:press-finish
`

const without = `
// {{withoutIntro}}
class Trip {
    String status = "requested"; // {{statusString}} // @step:l1-status
    String driver = ""; int paid = 0;

    void accept(String driver) {
        if (!status.equals("requested")) return; // {{checkHere}} // @step:l1-accept
        this.driver = driver; status = "accepted"; // @step:l1-accept
    }
    void start() {
        if (status.equals("accepted")) status = "onTrip"; // {{checkAgain}} // @step:l1-start
    }
    void finish() {
        paid += 180; status = "completed"; // {{forgotCheck}} // @step:l1-finish
    }
    void cancel() {
        if (status.equals("requested")) status = "cancelled"; // @step:l1-cancel
        else if (status.equals("accepted")) { paid += 50; status = "cancelled"; } // {{feeBranch}} // @step:l1-cancel-fee
        // {{onTripMissing}}
    }
}

trip.accept("Karim"); // {{everyPress}} // @step:l1-press
// {{withoutNext}}
`

const withPattern = `
// {{withAdd}}
class WaitingForRider extends BaseState { // {{newClass}} // @step:build-iface
    private final Instant since = Instant.now();

    @Override public void start(Trip trip) { // @step:build-iface
        if (minutesSince(since) > 5) trip.charge(20); // {{waitCharge}} // @step:w-wait
        trip.setState(new OnTrip()); // @step:w-start
    }
    @Override public void cancel(Trip trip) {
        trip.charge(70); trip.setState(new Cancelled()); // {{noShow}} // @step:w-cancel
    }
}

class Accepted extends BaseState {
    @Override public void arrive(Trip trip) { trip.setState(new WaitingForRider()); } // {{oneLine}} // @step:build-edit,w-arrive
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

export const java: CodeSet = {
  main: { filename: 'Trip.java', source: main },
  without: { filename: 'TripWithoutState.java', source: without },
  with: { filename: 'WaitingForRider.java', source: withPattern },
}
