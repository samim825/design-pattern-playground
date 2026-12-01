import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.
// Rust: no inheritance, so the "not allowed now" defaults are default methods on the TripState trait
// (it plays both State and BaseState). A state can't borrow the whole Trip that owns it, so each method
// gets the trip's Bill and returns the next state (None = stay); Trip then calls set_state with it.

const main = `
// {{stateIface}}
// {{baseState}}
pub trait TripState {
    fn accept(&self, _b: &mut Bill) -> Next { not_now("accept") } // @step:refuse-accept
    fn arrive(&self, _b: &mut Bill) -> Next { not_now("arrive") } // @step:refuse-arrive
    fn start(&self, _b: &mut Bill) -> Next { not_now("start") } // @step:refuse-start
    fn finish(&self, _b: &mut Bill) -> Next { not_now("finish") } // @step:refuse-finish
    fn cancel(&self, _b: &mut Bill) -> Next { not_now("cancel") } // @step:refuse-cancel
}
pub type Next = Option<Box<dyn TripState>>; // {{noneStays}}

// {{context}}
pub struct Bill { pub rider: String, pub fare: u32, pub paid: u32 }
impl Bill { pub fn charge(&mut self, amount: u32) { self.paid += amount; } } // {{riderPays}}
pub struct Trip { state: Box<dyn TripState>, pub bill: Bill } // {{startsRequested}}

impl Trip {
    fn set_state(&mut self, next: Next) { if let Some(s) = next { self.state = s; } } // {{onlySwitch}} // @step:set-state
    pub fn accept(&mut self) { let n = self.state.accept(&mut self.bill); self.set_state(n); } // {{delegates}} // @step:delegate-accept
    pub fn arrive(&mut self) { let n = self.state.arrive(&mut self.bill); self.set_state(n); } // @step:delegate-arrive
    pub fn start(&mut self) { let n = self.state.start(&mut self.bill); self.set_state(n); } // @step:delegate-start
    pub fn finish(&mut self) { let n = self.state.finish(&mut self.bill); self.set_state(n); } // @step:delegate-finish
    pub fn cancel(&mut self) { let n = self.state.cancel(&mut self.bill); self.set_state(n); } // @step:delegate-cancel
}

// {{concreteStates}}
pub struct Requested;
impl TripState for Requested {
    fn accept(&self, _b: &mut Bill) -> Next { Some(Box::new(Accepted)) } // @step:requested-accept
    fn cancel(&self, _b: &mut Bill) -> Next { Some(Box::new(Cancelled)) } // {{freeCancel}} // @step:requested-cancel
}
pub struct Accepted;
impl TripState for Accepted {
    fn arrive(&self, b: &mut Bill) -> Next { ping_rider(&b.rider, "Karim is here"); None } // {{justPing}} // @step:accepted-arrive
    fn start(&self, _b: &mut Bill) -> Next { Some(Box::new(OnTrip)) } // @step:accepted-start
    fn cancel(&self, b: &mut Bill) -> Next { b.charge(50); Some(Box::new(Cancelled)) } // {{lateFee}} // @step:accepted-cancel
}
pub struct OnTrip;
impl TripState for OnTrip {
    fn finish(&self, b: &mut Bill) -> Next { b.charge(b.fare); Some(Box::new(Completed)) } // {{payFare}} // @step:ontrip-finish
}
pub struct Completed;
impl TripState for Completed {} // {{allRefused}}
pub struct Cancelled;
impl TripState for Cancelled {}

// {{client}}
let mut trip = Trip { state: Box::new(Requested), bill: Bill { rider: "Nusrat".into(), fare: 180, paid: 0 } };
trip.accept(); // {{karimAccepts}} // @step:press-accept
trip.arrive(); // @step:press-arrive
trip.start(); // @step:press-start
trip.cancel(); // {{refusedNow}} // @step:press-cancel
trip.finish(); // {{paysFare}} // @step:press-finish
`

const without = `
// {{withoutIntro}}
pub struct Trip { pub status: &'static str, pub driver: String, pub paid: u32 } // {{statusString}} // @step:l1-status

impl Trip {
    pub fn accept(&mut self, driver: &str) {
        if self.status != "requested" { return; } // {{checkHere}} // @step:l1-accept
        self.driver = driver.into(); self.status = "accepted"; // @step:l1-accept
    }
    pub fn start(&mut self) {
        if self.status == "accepted" { self.status = "onTrip"; } // {{checkAgain}} // @step:l1-start
    }
    pub fn finish(&mut self) { self.paid += 180; self.status = "completed"; } // {{forgotCheck}} // @step:l1-finish
    pub fn cancel(&mut self) {
        match self.status {
            "requested" => self.status = "cancelled", // @step:l1-cancel
            "accepted" => { self.paid += 50; self.status = "cancelled"; } // {{feeBranch}} // @step:l1-cancel-fee
            _ => {} // {{onTripMissing}}
        }
    }
}

trip.accept("Karim"); // {{everyPress}} // @step:l1-press
// {{withoutNext}}
`

const withPattern = `
// {{withAdd}}
pub struct WaitingForRider { since: Instant } // {{newClass}} // @step:build-iface
impl TripState for WaitingForRider { // @step:build-iface
    fn start(&self, b: &mut Bill) -> Next {
        if minutes_since(self.since) > 5 { b.charge(20); } // {{waitCharge}} // @step:w-wait
        Some(Box::new(OnTrip)) // @step:w-start
    }
    fn cancel(&self, b: &mut Bill) -> Next { b.charge(70); Some(Box::new(Cancelled)) } // {{noShow}} // @step:w-cancel
}

impl TripState for Accepted {
    fn arrive(&self, _b: &mut Bill) -> Next { Some(Box::new(WaitingForRider { since: Instant::now() })) } // {{oneLine}} // @step:build-edit,w-arrive
    // {{restSame}}
}
impl Trip { /* … */ } // {{tripSame}} // @step:build-same,w-trip
impl TripState for OnTrip { /* … */ } // {{othersSame}} // @step:build-same,w-other

trip.arrive(); // {{karimArrives}} // @step:w-press-arrive
trip.start(); // @step:w-press-start
trip.cancel(); // @step:w-press-cancel
trip.finish(); // @step:w-press-finish
// {{withOneLine}}
`

export const rust: CodeSet = {
  main: { filename: 'trip.rs', source: main },
  without: { filename: 'trip_without_state.rs', source: without },
  with: { filename: 'waiting_for_rider.rs', source: withPattern },
}
