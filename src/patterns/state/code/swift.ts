import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.
// Swift: the "not allowed now" defaults live in a protocol extension (the BaseState role); each state is a
// small struct that implements only the buttons it allows.

const main = `
// {{stateIface}}
protocol TripState {
    func accept(_ trip: Trip)
    func arrive(_ trip: Trip)
    func start(_ trip: Trip)
    func finish(_ trip: Trip)
    func cancel(_ trip: Trip)
}

// {{baseState}}
extension TripState {
    func accept(_ trip: Trip) { notNow("accept") } // @step:refuse-accept
    func arrive(_ trip: Trip) { notNow("arrive") } // @step:refuse-arrive
    func start(_ trip: Trip) { notNow("start") } // @step:refuse-start
    func finish(_ trip: Trip) { notNow("finish") } // @step:refuse-finish
    func cancel(_ trip: Trip) { notNow("cancel") } // @step:refuse-cancel
}

// {{context}}
final class Trip {
    private var state: any TripState = Requested() // {{startsRequested}}
    let rider: String, fare: Int
    private(set) var paid = 0
    init(rider: String, fare: Int) { self.rider = rider; self.fare = fare }

    func setState(_ next: any TripState) { state = next } // {{onlySwitch}} // @step:set-state
    func charge(_ amount: Int) { paid += amount } // {{riderPays}}
    func accept() { state.accept(self) } // {{delegates}} // @step:delegate-accept
    func arrive() { state.arrive(self) } // @step:delegate-arrive
    func start() { state.start(self) } // @step:delegate-start
    func finish() { state.finish(self) } // @step:delegate-finish
    func cancel() { state.cancel(self) } // @step:delegate-cancel
}

// {{concreteStates}}
struct Requested: TripState {
    func accept(_ trip: Trip) { trip.setState(Accepted()) } // @step:requested-accept
    func cancel(_ trip: Trip) { trip.setState(Cancelled()) } // {{freeCancel}} // @step:requested-cancel
}
struct Accepted: TripState {
    func arrive(_ trip: Trip) { pingRider(trip.rider, "Karim is here") } // {{justPing}} // @step:accepted-arrive
    func start(_ trip: Trip) { trip.setState(OnTrip()) } // @step:accepted-start
    func cancel(_ trip: Trip) { trip.charge(50); trip.setState(Cancelled()) } // {{lateFee}} // @step:accepted-cancel
}
struct OnTrip: TripState {
    func finish(_ trip: Trip) { trip.charge(trip.fare); trip.setState(Completed()) } // {{payFare}} // @step:ontrip-finish
}
struct Completed: TripState {} // {{allRefused}}
struct Cancelled: TripState {}

// {{client}}
let trip = Trip(rider: "Nusrat", fare: 180)
trip.accept() // {{karimAccepts}} // @step:press-accept
trip.arrive() // @step:press-arrive
trip.start() // @step:press-start
trip.cancel() // {{refusedNow}} // @step:press-cancel
trip.finish() // {{paysFare}} // @step:press-finish
`

const without = `
// {{withoutIntro}}
final class Trip {
    var status = "requested" // {{statusString}} // @step:l1-status
    var driver = "", paid = 0

    func accept(driver: String) {
        guard status == "requested" else { return } // {{checkHere}} // @step:l1-accept
        self.driver = driver; status = "accepted" // @step:l1-accept
    }
    func start() {
        if status == "accepted" { status = "onTrip" } // {{checkAgain}} // @step:l1-start
    }
    func finish() { paid += 180; status = "completed" } // {{forgotCheck}} // @step:l1-finish
    func cancel() {
        switch status {
        case "requested": status = "cancelled" // @step:l1-cancel
        case "accepted": paid += 50; status = "cancelled" // {{feeBranch}} // @step:l1-cancel-fee
        default: break // {{onTripMissing}}
        }
    }
}

trip.accept(driver: "Karim") // {{everyPress}} // @step:l1-press
// {{withoutNext}}
`

const withPattern = `
// {{withAdd}}
struct WaitingForRider: TripState { // {{newClass}} // @step:build-iface
    let since = Date()

    func start(_ trip: Trip) { // @step:build-iface
        if minutesSince(since) > 5 { trip.charge(20) } // {{waitCharge}} // @step:w-wait
        trip.setState(OnTrip()) // @step:w-start
    }
    func cancel(_ trip: Trip) { trip.charge(70); trip.setState(Cancelled()) } // {{noShow}} // @step:w-cancel
}

struct Accepted: TripState {
    func arrive(_ trip: Trip) { trip.setState(WaitingForRider()) } // {{oneLine}} // @step:build-edit,w-arrive
    // {{restSame}}
}
final class Trip { /* … */ } // {{tripSame}} // @step:build-same,w-trip
struct OnTrip: TripState { /* … */ } // {{othersSame}} // @step:build-same,w-other

trip.arrive() // {{karimArrives}} // @step:w-press-arrive
trip.start() // @step:w-press-start
trip.cancel() // @step:w-press-cancel
trip.finish() // @step:w-press-finish
// {{withOneLine}}
`

export const swift: CodeSet = {
  main: { filename: 'Trip.swift', source: main },
  without: { filename: 'TripWithoutState.swift', source: without },
  with: { filename: 'WaitingForRider.swift', source: withPattern },
}
