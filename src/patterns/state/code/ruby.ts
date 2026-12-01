import type { CodeSet } from '@/types/pattern'

// Same story and @step ids as ts.ts — see CLAUDE.md for the conventions.
// Ruby: duck typing, so there is no separate interface: the TripState base class lists every button and
// answers "not allowed now" by default (it plays both State and BaseState).

const main = `
# {{stateIface}}
# {{baseState}}
class TripState
  def accept(trip) = not_now("accept") # @step:refuse-accept
  def arrive(trip) = not_now("arrive") # @step:refuse-arrive
  def start(trip) = not_now("start") # @step:refuse-start
  def finish(trip) = not_now("finish") # @step:refuse-finish
  def cancel(trip) = not_now("cancel") # @step:refuse-cancel
end

# {{context}}
class Trip
  attr_reader :rider, :fare, :paid
  attr_writer :state # {{onlySwitch}} # @step:set-state

  def initialize(rider, fare)
    @rider, @fare, @paid = rider, fare, 0
    @state = Requested.new # {{startsRequested}}
  end

  def charge(amount) = (@paid += amount) # {{riderPays}}
  def accept = @state.accept(self) # {{delegates}} # @step:delegate-accept
  def arrive = @state.arrive(self) # @step:delegate-arrive
  def start = @state.start(self) # @step:delegate-start
  def finish = @state.finish(self) # @step:delegate-finish
  def cancel = @state.cancel(self) # @step:delegate-cancel
end

# {{concreteStates}}
class Requested < TripState
  def accept(trip) = (trip.state = Accepted.new) # @step:requested-accept
  def cancel(trip) = (trip.state = Cancelled.new) # {{freeCancel}} # @step:requested-cancel
end

class Accepted < TripState
  def arrive(trip) = ping_rider(trip.rider, "Karim is here") # {{justPing}} # @step:accepted-arrive
  def start(trip) = (trip.state = OnTrip.new) # @step:accepted-start
  def cancel(trip)
    trip.charge(50); trip.state = Cancelled.new # {{lateFee}} # @step:accepted-cancel
  end
end

class OnTrip < TripState
  def finish(trip)
    trip.charge(trip.fare); trip.state = Completed.new # {{payFare}} # @step:ontrip-finish
  end
end

class Completed < TripState; end # {{allRefused}}
class Cancelled < TripState; end

# {{client}}
trip = Trip.new("Nusrat", 180)
trip.accept # {{karimAccepts}} # @step:press-accept
trip.arrive # @step:press-arrive
trip.start # @step:press-start
trip.cancel # {{refusedNow}} # @step:press-cancel
trip.finish # {{paysFare}} # @step:press-finish
`

const without = `
# {{withoutIntro}}
class Trip
  attr_reader :status, :driver, :paid

  def initialize
    @status, @driver, @paid = "requested", nil, 0 # {{statusString}} # @step:l1-status
  end

  def accept(driver)
    return unless @status == "requested" # {{checkHere}} # @step:l1-accept
    @driver, @status = driver, "accepted" # @step:l1-accept
  end

  def start = (@status = "onTrip" if @status == "accepted") # {{checkAgain}} # @step:l1-start
  def finish = (@paid += 180; @status = "completed") # {{forgotCheck}} # @step:l1-finish

  def cancel
    case @status
    when "requested" then @status = "cancelled" # @step:l1-cancel
    when "accepted" then @paid += 50; @status = "cancelled" # {{feeBranch}} # @step:l1-cancel-fee
    end # {{onTripMissing}}
  end
end

trip.accept("Karim") # {{everyPress}} # @step:l1-press
# {{withoutNext}}
`

const withPattern = `
# {{withAdd}}
class WaitingForRider < TripState # {{newClass}} # @step:build-iface
  def initialize = (@since = Time.now)

  def start(trip) # @step:build-iface
    trip.charge(20) if minutes_since(@since) > 5 # {{waitCharge}} # @step:w-wait
    trip.state = OnTrip.new # @step:w-start
  end

  def cancel(trip)
    trip.charge(70); trip.state = Cancelled.new # {{noShow}} # @step:w-cancel
  end
end

class Accepted < TripState
  def arrive(trip) = (trip.state = WaitingForRider.new) # {{oneLine}} # @step:build-edit,w-arrive
  # {{restSame}}
end
class Trip; end # {{tripSame}} # @step:build-same,w-trip
class OnTrip < TripState; end # {{othersSame}} # @step:build-same,w-other

trip.arrive # {{karimArrives}} # @step:w-press-arrive
trip.start # @step:w-press-start
trip.cancel # @step:w-press-cancel
trip.finish # @step:w-press-finish
# {{withOneLine}}
`

export const ruby: CodeSet = {
  main: { filename: 'trip.rb', source: main },
  without: { filename: 'trip_without_state.rb', source: without },
  with: { filename: 'waiting_for_rider.rb', source: withPattern },
}
