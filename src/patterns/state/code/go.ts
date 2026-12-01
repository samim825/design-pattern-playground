import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.
// Go: no inheritance, so the "not allowed now" defaults live in a baseState struct that every state
// embeds; a state "overrides" a button by defining that method itself.

const main = `
// {{stateIface}}
type TripState interface {
    Accept(t *Trip)
    Arrive(t *Trip)
    Start(t *Trip)
    Finish(t *Trip)
    Cancel(t *Trip)
}

// {{context}}
type Trip struct {
    state      TripState // {{startsRequested}}
    Rider      string
    Fare, Paid int
}

func NewTrip(rider string, fare int) *Trip { return &Trip{state: Requested{}, Rider: rider, Fare: fare} }
func (t *Trip) SetState(next TripState) { t.state = next } // {{onlySwitch}} // @step:set-state
func (t *Trip) Charge(amount int)       { t.Paid += amount } // {{riderPays}}
func (t *Trip) Accept() { t.state.Accept(t) } // {{delegates}} // @step:delegate-accept
func (t *Trip) Arrive() { t.state.Arrive(t) } // @step:delegate-arrive
func (t *Trip) Start()  { t.state.Start(t) } // @step:delegate-start
func (t *Trip) Finish() { t.state.Finish(t) } // @step:delegate-finish
func (t *Trip) Cancel() { t.state.Cancel(t) } // @step:delegate-cancel

// {{baseState}}
type baseState struct{}

func (baseState) Accept(*Trip) { notNow("accept") } // @step:refuse-accept
func (baseState) Arrive(*Trip) { notNow("arrive") } // @step:refuse-arrive
func (baseState) Start(*Trip)  { notNow("start") } // @step:refuse-start
func (baseState) Finish(*Trip) { notNow("finish") } // @step:refuse-finish
func (baseState) Cancel(*Trip) { notNow("cancel") } // @step:refuse-cancel

// {{concreteStates}}
type Requested struct{ baseState }
type Accepted struct{ baseState }
type OnTrip struct{ baseState }
type Completed struct{ baseState } // {{allRefused}}
type Cancelled struct{ baseState }

func (Requested) Accept(t *Trip) { t.SetState(Accepted{}) } // @step:requested-accept
func (Requested) Cancel(t *Trip) { t.SetState(Cancelled{}) } // {{freeCancel}} // @step:requested-cancel
func (Accepted) Arrive(t *Trip)  { pingRider(t.Rider, "Karim is here") } // {{justPing}} // @step:accepted-arrive
func (Accepted) Start(t *Trip)   { t.SetState(OnTrip{}) } // @step:accepted-start
func (Accepted) Cancel(t *Trip)  { t.Charge(50); t.SetState(Cancelled{}) } // {{lateFee}} // @step:accepted-cancel
func (OnTrip) Finish(t *Trip)    { t.Charge(t.Fare); t.SetState(Completed{}) } // {{payFare}} // @step:ontrip-finish

// {{client}}
trip := NewTrip("Nusrat", 180)
trip.Accept() // {{karimAccepts}} // @step:press-accept
trip.Arrive() // @step:press-arrive
trip.Start() // @step:press-start
trip.Cancel() // {{refusedNow}} // @step:press-cancel
trip.Finish() // {{paysFare}} // @step:press-finish
`

const without = `
// {{withoutIntro}}
type Trip struct {
    Status string // {{statusString}} // @step:l1-status
    Driver string
    Paid   int
}

func (t *Trip) Accept(driver string) {
    if t.Status != "requested" { return } // {{checkHere}} // @step:l1-accept
    t.Driver, t.Status = driver, "accepted" // @step:l1-accept
}
func (t *Trip) Start() {
    if t.Status == "accepted" { t.Status = "onTrip" } // {{checkAgain}} // @step:l1-start
}
func (t *Trip) Finish() { t.Paid += 180; t.Status = "completed" } // {{forgotCheck}} // @step:l1-finish
func (t *Trip) Cancel() {
    switch t.Status {
    case "requested": t.Status = "cancelled" // @step:l1-cancel
    case "accepted": t.Paid += 50; t.Status = "cancelled" // {{feeBranch}} // @step:l1-cancel-fee
    } // {{onTripMissing}}
}

trip.Accept("Karim") // {{everyPress}} // @step:l1-press
// {{withoutNext}}
`

const withPattern = `
// {{withAdd}}
type WaitingForRider struct { // {{newClass}} // @step:build-iface
    baseState
    since time.Time
}

func (w WaitingForRider) Start(t *Trip) { // @step:build-iface
    if minutesSince(w.since) > 5 { t.Charge(20) } // {{waitCharge}} // @step:w-wait
    t.SetState(OnTrip{}) // @step:w-start
}
func (WaitingForRider) Cancel(t *Trip) { t.Charge(70); t.SetState(Cancelled{}) } // {{noShow}} // @step:w-cancel

func (Accepted) Arrive(t *Trip) { t.SetState(WaitingForRider{since: time.Now()}) } // {{oneLine}} // @step:build-edit,w-arrive
// {{restSame}}
type Trip struct { /* … */ } // {{tripSame}} // @step:build-same,w-trip
func (OnTrip) Finish(t *Trip) { /* … */ } // {{othersSame}} // @step:build-same,w-other

trip.Arrive() // {{karimArrives}} // @step:w-press-arrive
trip.Start() // @step:w-press-start
trip.Cancel() // @step:w-press-cancel
trip.Finish() // @step:w-press-finish
// {{withOneLine}}
`

export const go: CodeSet = {
  main: { filename: 'trip.go', source: main },
  without: { filename: 'trip_without_state.go', source: without },
  with: { filename: 'waiting_for_rider.go', source: withPattern },
}
