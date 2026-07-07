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

## Service provider dashboard

- Public login now supports Customer, Hall Owner, and Event Service Provider roles
- Demo provider credentials: `provider@demo.com` / `demo123`
- Provider dashboard includes request management, package overview, portfolio preview, availability calendar, revenue, rating, confirmed requests, and new request stats
- Providers can confirm or reject incoming service requests

## Enterprise SaaS marketplace upgrade

- Rebranded fees to Buyer Protection & Escrow Fee at 3%
- Checkout includes recommended service add-ons, escrow trust messaging, token advance and full-pay options
- Venue Host dashboard includes accept/payment-link workflow, planner chat, alternative-date decline, offline booking logging, financials/invoices, and WhatsApp automation setting
- Provider dashboard includes high-performing demo metrics, tiered packages, portfolio grid, request management, and availability
- Admin panel includes marketplace revenue breakdown and system health automation metrics
