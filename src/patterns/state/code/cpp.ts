import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.
// C++: TripState's virtual methods default to "not allowed now", so it plays both State and BaseState.
// Trip owns its current state through a std::unique_ptr; setState() replaces (and frees) the old one,
// so a state must not touch its own members after calling it.

const main = `
// {{stateIface}}
class Trip;
class TripState {
public:
    virtual ~TripState() = default;
    virtual void accept(Trip& trip) { notNow("accept"); } // {{baseState}} // @step:refuse-accept
    virtual void arrive(Trip& trip) { notNow("arrive"); } // @step:refuse-arrive
    virtual void start(Trip& trip) { notNow("start"); } // @step:refuse-start
    virtual void finish(Trip& trip) { notNow("finish"); } // @step:refuse-finish
    virtual void cancel(Trip& trip) { notNow("cancel"); } // @step:refuse-cancel
};

// {{context}}
class Trip {
    std::unique_ptr<TripState> state; // {{startsRequested}}
public:
    std::string rider; int fare; int paid = 0;
    Trip(std::string r, int f);
    void setState(std::unique_ptr<TripState> next) { state = std::move(next); } // {{onlySwitch}} // @step:set-state
    void charge(int amount) { paid += amount; } // {{riderPays}}
    void accept() { state->accept(*this); } // {{delegates}} // @step:delegate-accept
    void arrive() { state->arrive(*this); } // @step:delegate-arrive
    void start() { state->start(*this); } // @step:delegate-start
    void finish() { state->finish(*this); } // @step:delegate-finish
    void cancel() { state->cancel(*this); } // @step:delegate-cancel
};

// {{concreteStates}}
class Completed : public TripState {}; // {{allRefused}}
class Cancelled : public TripState {};
class OnTrip : public TripState {
    void finish(Trip& t) override { t.charge(t.fare); t.setState(std::make_unique<Completed>()); } // {{payFare}} // @step:ontrip-finish
};
class Accepted : public TripState {
    void arrive(Trip& t) override { pingRider(t.rider, "Karim is here"); } // {{justPing}} // @step:accepted-arrive
    void start(Trip& t) override { t.setState(std::make_unique<OnTrip>()); } // @step:accepted-start
    void cancel(Trip& t) override { t.charge(50); t.setState(std::make_unique<Cancelled>()); } // {{lateFee}} // @step:accepted-cancel
};
class Requested : public TripState {
    void accept(Trip& t) override { t.setState(std::make_unique<Accepted>()); } // @step:requested-accept
    void cancel(Trip& t) override { t.setState(std::make_unique<Cancelled>()); } // {{freeCancel}} // @step:requested-cancel
};
Trip::Trip(std::string r, int f) : state(std::make_unique<Requested>()), rider(std::move(r)), fare(f) {}

// {{client}}
Trip trip("Nusrat", 180);
trip.accept(); // {{karimAccepts}} // @step:press-accept
trip.arrive(); // @step:press-arrive
trip.start(); // @step:press-start
trip.cancel(); // {{refusedNow}} // @step:press-cancel
trip.finish(); // {{paysFare}} // @step:press-finish
`

const without = `
// {{withoutIntro}}
struct Trip {
    std::string status = "requested"; // {{statusString}} // @step:l1-status
    std::string driver; int paid = 0;

    void accept(const std::string& d) {
        if (status != "requested") return; // {{checkHere}} // @step:l1-accept
        driver = d; status = "accepted"; // @step:l1-accept
    }
    void start() {
        if (status == "accepted") status = "onTrip"; // {{checkAgain}} // @step:l1-start
    }
    void finish() { paid += 180; status = "completed"; } // {{forgotCheck}} // @step:l1-finish
    void cancel() {
        if (status == "requested") status = "cancelled"; // @step:l1-cancel
        else if (status == "accepted") { paid += 50; status = "cancelled"; } // {{feeBranch}} // @step:l1-cancel-fee
        // {{onTripMissing}}
    }
};

trip.accept("Karim"); // {{everyPress}} // @step:l1-press
// {{withoutNext}}
`

const withPattern = `
// {{withAdd}}
class WaitingForRider : public TripState { // {{newClass}} // @step:build-iface
    std::chrono::steady_clock::time_point since = std::chrono::steady_clock::now();
    void start(Trip& t) override { // @step:build-iface
        if (minutesSince(since) > 5) t.charge(20); // {{waitCharge}} // @step:w-wait
        t.setState(std::make_unique<OnTrip>()); // @step:w-start
    }
    void cancel(Trip& t) override { t.charge(70); t.setState(std::make_unique<Cancelled>()); } // {{noShow}} // @step:w-cancel
};

class Accepted : public TripState {
    void arrive(Trip& t) override { t.setState(std::make_unique<WaitingForRider>()); } // {{oneLine}} // @step:build-edit,w-arrive
    // {{restSame}}
};
class Trip { /* … */ }; // {{tripSame}} // @step:build-same,w-trip
class OnTrip : public TripState { /* … */ }; // {{othersSame}} // @step:build-same,w-other

trip.arrive(); // {{karimArrives}} // @step:w-press-arrive
trip.start(); // @step:w-press-start
trip.cancel(); // @step:w-press-cancel
trip.finish(); // @step:w-press-finish
// {{withOneLine}}
`

export const cpp: CodeSet = {
  main: { filename: 'trip.cpp', source: main },
  without: { filename: 'trip_without_state.cpp', source: without },
  with: { filename: 'waiting_for_rider.cpp', source: withPattern },
}
