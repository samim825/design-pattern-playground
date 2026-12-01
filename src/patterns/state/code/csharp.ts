import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.

const main = `
// {{stateIface}}
public interface ITripState
{
    void Accept(Trip trip);
    void Arrive(Trip trip);
    void Start(Trip trip);
    void Finish(Trip trip);
    void Cancel(Trip trip);
}

// {{context}}
public class Trip(string rider, decimal fare)
{
    private ITripState _state = new Requested(); // {{startsRequested}}
    public string Rider => rider;
    public decimal Fare => fare;
    public decimal Paid { get; private set; }

    public void SetState(ITripState next) => _state = next; // {{onlySwitch}} // @step:set-state
    public void Charge(decimal amount) => Paid += amount; // {{riderPays}}
    public void Accept() => _state.Accept(this); // {{delegates}} // @step:delegate-accept
    public void Arrive() => _state.Arrive(this); // @step:delegate-arrive
    public void Start() => _state.Start(this); // @step:delegate-start
    public void Finish() => _state.Finish(this); // @step:delegate-finish
    public void Cancel() => _state.Cancel(this); // @step:delegate-cancel
}

// {{baseState}}
public abstract class BaseState : ITripState
{
    public virtual void Accept(Trip trip) => NotNow("accept"); // @step:refuse-accept
    public virtual void Arrive(Trip trip) => NotNow("arrive"); // @step:refuse-arrive
    public virtual void Start(Trip trip) => NotNow("start"); // @step:refuse-start
    public virtual void Finish(Trip trip) => NotNow("finish"); // @step:refuse-finish
    public virtual void Cancel(Trip trip) => NotNow("cancel"); // @step:refuse-cancel
}

// {{concreteStates}}
public class Requested : BaseState
{
    public override void Accept(Trip trip) => trip.SetState(new Accepted()); // @step:requested-accept
    public override void Cancel(Trip trip) => trip.SetState(new Cancelled()); // {{freeCancel}} // @step:requested-cancel
}
public class Accepted : BaseState
{
    public override void Arrive(Trip trip) => PingRider(trip.Rider, "Karim is here"); // {{justPing}} // @step:accepted-arrive
    public override void Start(Trip trip) => trip.SetState(new OnTrip()); // @step:accepted-start
    public override void Cancel(Trip trip) { trip.Charge(50m); trip.SetState(new Cancelled()); } // {{lateFee}} // @step:accepted-cancel
}
public class OnTrip : BaseState
{
    public override void Finish(Trip trip) { trip.Charge(trip.Fare); trip.SetState(new Completed()); } // {{payFare}} // @step:ontrip-finish
}
public class Completed : BaseState { } // {{allRefused}}
public class Cancelled : BaseState { }

// {{client}}
var trip = new Trip("Nusrat", 180m);
trip.Accept(); // {{karimAccepts}} // @step:press-accept
trip.Arrive(); // @step:press-arrive
trip.Start(); // @step:press-start
trip.Cancel(); // {{refusedNow}} // @step:press-cancel
trip.Finish(); // {{paysFare}} // @step:press-finish
`

const without = `
// {{withoutIntro}}
public class Trip
{
    public string Status = "requested"; // {{statusString}} // @step:l1-status
    public string Driver = ""; public decimal Paid;

    public void Accept(string driver)
    {
        if (Status != "requested") return; // {{checkHere}} // @step:l1-accept
        Driver = driver; Status = "accepted"; // @step:l1-accept
    }
    public void Start()
    {
        if (Status == "accepted") Status = "onTrip"; // {{checkAgain}} // @step:l1-start
    }
    public void Finish() { Paid += 180m; Status = "completed"; } // {{forgotCheck}} // @step:l1-finish
    public void Cancel()
    {
        if (Status == "requested") Status = "cancelled"; // @step:l1-cancel
        else if (Status == "accepted") { Paid += 50m; Status = "cancelled"; } // {{feeBranch}} // @step:l1-cancel-fee
        // {{onTripMissing}}
    }
}

trip.Accept("Karim"); // {{everyPress}} // @step:l1-press
// {{withoutNext}}
`

const withPattern = `
// {{withAdd}}
public class WaitingForRider : BaseState // {{newClass}} // @step:build-iface
{
    private readonly DateTime _since = DateTime.Now;

    public override void Start(Trip trip) // @step:build-iface
    {
        if (MinutesSince(_since) > 5) trip.Charge(20m); // {{waitCharge}} // @step:w-wait
        trip.SetState(new OnTrip()); // @step:w-start
    }
    public override void Cancel(Trip trip) { trip.Charge(70m); trip.SetState(new Cancelled()); } // {{noShow}} // @step:w-cancel
}

public class Accepted : BaseState
{
    public override void Arrive(Trip trip) => trip.SetState(new WaitingForRider()); // {{oneLine}} // @step:build-edit,w-arrive
    // {{restSame}}
}
public class Trip { /* … */ } // {{tripSame}} // @step:build-same,w-trip
public class OnTrip : BaseState { /* … */ } // {{othersSame}} // @step:build-same,w-other

trip.Arrive(); // {{karimArrives}} // @step:w-press-arrive
trip.Start(); // @step:w-press-start
trip.Cancel(); // @step:w-press-cancel
trip.Finish(); // @step:w-press-finish
// {{withOneLine}}
`

export const csharp: CodeSet = {
  main: { filename: 'Trip.cs', source: main },
  without: { filename: 'TripWithoutState.cs', source: without },
  with: { filename: 'WaitingForRider.cs', source: withPattern },
}
