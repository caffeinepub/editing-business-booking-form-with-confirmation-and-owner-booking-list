import Array "mo:core/Array";
import Map "mo:core/Map";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

// NO MIGRATION NEEDED!
actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User profile type and storage
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  // User profile management functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Booking type and storage
  type Booking = {
    id : Nat;
    timestamp : Time.Time;
    customerName : Text;
    contactNumber : Text;
    editType : Text;
    notes : ?Text;
  };

  let bookings = Map.empty<Nat, Booking>();
  var nextId = 0;

  module Booking {
    public func compareByTimestampDesc(b1 : Booking, b2 : Booking) : Order.Order {
      Int.compare(b2.timestamp, b1.timestamp);
    };
  };

  // Public booking submission - accessible to all users including guests
  public shared ({ caller }) func submitBooking(customerName : Text, contactNumber : Text, editType : Text, notes : ?Text) : async Nat {
    let id = nextId;
    nextId += 1;

    let booking : Booking = {
      id;
      timestamp = Time.now();
      customerName;
      contactNumber;
      editType;
      notes;
    };

    bookings.add(id, booking);
    id;
  };

  // Admin-only: View all bookings (owner-facing page)
  public query ({ caller }) func getAllBookings() : async [Booking] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view bookings");
    };
    bookings.values().toArray().sort(Booking.compareByTimestampDesc);
  };

  // Admin-only: Filter bookings by contact number
  public query ({ caller }) func filterBookingsByContactNumber(contactNumber : Text) : async [Booking] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can filter bookings");
    };
    bookings.values().toArray().sort(Booking.compareByTimestampDesc).filter(func(b) { b.contactNumber == contactNumber });
  };

  // Admin-only: Filter bookings by edit type
  public query ({ caller }) func filterBookingsByEditType(editType : Text) : async [Booking] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can filter bookings");
    };
    bookings.values().toArray().sort(Booking.compareByTimestampDesc).filter(func(b) { b.editType == editType });
  };

  // Admin-only: Search bookings
  public query ({ caller }) func searchBookings(searchTerm : Text) : async [Booking] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can search bookings");
    };
    bookings.values().toArray().sort(Booking.compareByTimestampDesc).filter(
      func(b) {
        if (b.customerName.contains(#text searchTerm) or b.contactNumber.contains(#text searchTerm)) { return true };
        switch (b.notes) {
          case (?notes) { notes.contains(#text searchTerm) };
          case (null) { false };
        };
      }
    );
  };

  // Admin-only: Get specific booking
  public query ({ caller }) func getBooking(id : Nat) : async Booking {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view booking details");
    };
    switch (bookings.get(id)) {
      case (null) { Runtime.trap("Booking does not exist") };
      case (?booking) { booking };
    };
  };
};
