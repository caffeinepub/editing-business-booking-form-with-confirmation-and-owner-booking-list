# Specification

## Summary
**Goal:** Make the Booking page “Submit Booking” button reliably clickable and ensure bookings can be submitted (including by anonymous users), with clear UI feedback while the backend actor initializes or fails.

**Planned changes:**
- Fix Booking page UI state so the “Submit Booking” button is not permanently disabled when the backend actor is null/loading or when actor initialization temporarily errors.
- Ensure valid submissions trigger the existing booking mutation and call the backend `submitBooking` method; keep existing inline validation behavior for invalid inputs.
- Add a clear loading state/message while the backend actor is initializing and a recoverable error state (English) with an explicit Retry action to re-attempt actor creation without refreshing.
- Verify `submitBooking` remains publicly accessible for anonymous callers and adjust backend authorization logic only if anonymous submissions are being rejected, while keeping admin-only protections for admin endpoints.

**User-visible outcome:** Users can load the Booking page, see clear loading/error feedback for backend connectivity, click “Submit Booking” once ready, and successfully submit a booking with valid inputs even when not logged in.
