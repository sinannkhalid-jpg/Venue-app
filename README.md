# VenueBook

A mobile-first venue booking prototype for discovering, saving, and booking wedding halls, auditoriums, convention centres, and event venues.

## Run locally

Open `index.html` in a browser, or serve the folder with any static server.

## Tests

```bash
npm test
```

The tests cover search, saved venues, login/logout session handling, gallery rendering, and basic static quality checks.

## Current prototype features

- Customer and owner login flows
- Dedicated `/admin` route for admin access
- Venue search with filters and sorting
- Venue-specific demo availability calendar
- Booking request flow with status timeline
- Owner approve/reject flow with rejection reason
- Admin venue approval queue
- Saved venues, bookings, profile, and chat UI prototypes

## Event services marketplace prototype

- Service categories for photography, makeup, event management, decoration, catering, and sound/lighting
- Provider list and provider profile screens
- Portfolio image previews for service providers
- Package selection with pricing
- Selected services added to booking price summary
- Selected services stored in booking requests and shown to customers/owners

## Standalone event services flow

- Saved venues moved to Profile while bottom navigation now exposes Services
- Users can browse event service providers without booking a venue
- Provider packages support both `Add to Event Plan` and `Request Service Only`
- Service-only request form collects event date, time, city, event type, guests, venue info, and notes
- Service requests appear in the Bookings/Requests page alongside venue bookings
