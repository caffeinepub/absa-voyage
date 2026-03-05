# Specification

## Summary
**Goal:** Build an installable, mobile-first Absa Voyage PWA where customers can browse Hajj/Umrah offers, book packages, and pay with Stripe, while admins can manage and publish offers using Internet Identity authentication and role-based access.

**Planned changes:**
- Create a responsive PWA shell with SPA navigation, manifest, and installable support.
- Add Internet Identity sign-in/sign-out with persistent authenticated state and protected routes.
- Build customer pages: published offers list, offer detail with media previews, package selection, and booking flow summary.
- Implement bookings for authenticated customers: create booking, view booking history, and show booking status.
- Integrate Stripe checkout/payment into the booking flow and reflect payment outcomes in booking status (no secret key exposure on frontend).
- Build an admin portal gated by an admin allowlist (principal-based): create/edit/delete offers, publish/unpublish, and manage per-offer media (audio/video/image with title + URL).
- Apply a consistent Absa Voyage visual theme across navigation, cards, forms, and buttons (avoid blue/purple as primary colors).

**User-visible outcome:** Users can install the Absa Voyage app, sign in with Internet Identity, browse and view published offers with media, choose a package, create a booking and pay via Stripe, then view their booking history; admins can sign in to a protected portal to publish and manage offers and attached media.
