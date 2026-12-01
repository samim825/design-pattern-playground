import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.

const main = `
# {{stateIface}}
class TripState(Protocol):
    def accept(self, trip: "Trip") -> None: ...
    def arrive(self, trip: "Trip") -> None: ...
    def start(self, trip: "Trip") -> None: ...
    def finish(self, trip: "Trip") -> None: ...
    def cancel(self, trip: "Trip") -> None: ...

# {{context}}
class Trip:
    def __init__(self, rider: str, fare: int) -> None:
        self.rider, self.fare, self.paid = rider, fare, 0
        self._state: TripState = Requested()  # {{startsRequested}}

    def set_state(self, nxt: TripState) -> None: self._state = nxt  # {{onlySwitch}} # @step:set-state
    def charge(self, amount: int) -> None: self.paid += amount  # {{riderPays}}
    def accept(self) -> None: self._state.accept(self)  # {{delegates}} # @step:delegate-accept
    def arrive(self) -> None: self._state.arrive(self)  # @step:delegate-arrive
    def start(self) -> None: self._state.start(self)  # @step:delegate-start
    def finish(self) -> None: self._state.finish(self)  # @step:delegate-finish
    def cancel(self) -> None: self._state.cancel(self)  # @step:delegate-cancel

# {{baseState}}
class BaseState:
    def accept(self, trip: Trip) -> None: not_now("accept")  # @step:refuse-accept
    def arrive(self, trip: Trip) -> None: not_now("arrive")  # @step:refuse-arrive
    def start(self, trip: Trip) -> None: not_now("start")  # @step:refuse-start
    def finish(self, trip: Trip) -> None: not_now("finish")  # @step:refuse-finish
    def cancel(self, trip: Trip) -> None: not_now("cancel")  # @step:refuse-cancel

# {{concreteStates}}
class Requested(BaseState):
    def accept(self, trip: Trip) -> None: trip.set_state(Accepted())  # @step:requested-accept
    def cancel(self, trip: Trip) -> None: trip.set_state(Cancelled())  # {{freeCancel}} # @step:requested-cancel

class Accepted(BaseState):
    def arrive(self, trip: Trip) -> None: ping_rider(trip.rider, "Karim is here")  # {{justPing}} # @step:accepted-arrive
    def start(self, trip: Trip) -> None: trip.set_state(OnTrip())  # @step:accepted-start
    def cancel(self, trip: Trip) -> None:
        trip.charge(50); trip.set_state(Cancelled())  # {{lateFee}} # @step:accepted-cancel

class OnTrip(BaseState):
    def finish(self, trip: Trip) -> None:
        trip.charge(trip.fare); trip.set_state(Completed())  # {{payFare}} # @step:ontrip-finish

class Completed(BaseState): pass  # {{allRefused}}
class Cancelled(BaseState): pass

# {{client}}
trip = Trip("Nusrat", 180)
trip.accept()  # {{karimAccepts}} # @step:press-accept
trip.arrive()  # @step:press-arrive
trip.start()  # @step:press-start
trip.cancel()  # {{refusedNow}} # @step:press-cancel
trip.finish()  # {{paysFare}} # @step:press-finish
`

const without = `
# {{withoutIntro}}
class Trip:
    def __init__(self) -> None:
        self.status = "requested"  # {{statusString}} # @step:l1-status
        self.driver, self.paid = "", 0

    def accept(self, driver: str) -> None:
        if self.status != "requested": return  # {{checkHere}} # @step:l1-accept
        self.driver, self.status = driver, "accepted"  # @step:l1-accept

    def start(self) -> None:
        if self.status == "accepted": self.status = "onTrip"  # {{checkAgain}} # @step:l1-start

    def finish(self) -> None:
        self.paid += 180; self.status = "completed"  # {{forgotCheck}} # @step:l1-finish

    def cancel(self) -> None:
        if self.status == "requested": self.status = "cancelled"  # @step:l1-cancel
        elif self.status == "accepted": self.paid += 50; self.status = "cancelled"  # {{feeBranch}} # @step:l1-cancel-fee
        # {{onTripMissing}}

trip.accept("Karim")  # {{everyPress}} # @step:l1-press
# {{withoutNext}}
`

const withPattern = `
# {{withAdd}}
class WaitingForRider(BaseState):  # {{newClass}} # @step:build-iface
    def __init__(self) -> None:
        self.since = time.monotonic()

    def start(self, trip: Trip) -> None:  # @step:build-iface
        if minutes_since(self.since) > 5: trip.charge(20)  # {{waitCharge}} # @step:w-wait
        trip.set_state(OnTrip())  # @step:w-start

    def cancel(self, trip: Trip) -> None:
        trip.charge(70); trip.set_state(Cancelled())  # {{noShow}} # @step:w-cancel

class Accepted(BaseState):
    def arrive(self, trip: Trip) -> None: trip.set_state(WaitingForRider())  # {{oneLine}} # @step:build-edit,w-arrive
    # {{restSame}}

class Trip: ...  # {{tripSame}} # @step:build-same,w-trip
class OnTrip(BaseState): ...  # {{othersSame}} # @step:build-same,w-other

trip.arrive()  # {{karimArrives}} # @step:w-press-arrive
trip.start()  # @step:w-press-start
trip.cancel()  # @step:w-press-cancel
trip.finish()  # @step:w-press-finish
# {{withOneLine}}
`

export const python: CodeSet = {
  main: { filename: 'trip.py', source: main },
  without: { filename: 'trip_without_state.py', source: without },
  with: { filename: 'waiting_for_rider.py', source: withPattern },
}
