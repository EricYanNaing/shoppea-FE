---
name: Shoppea Marketplace
colors:
  surface: '#fcf8ff'
  surface-dim: '#dad8ec'
  surface-bright: '#fcf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f5f2ff'
  surface-container: '#efecff'
  surface-container-high: '#e9e6fa'
  surface-container-highest: '#e3e0f4'
  on-surface: '#1a1a28'
  on-surface-variant: '#484555'
  inverse-surface: '#2f2f3e'
  inverse-on-surface: '#f2efff'
  outline: '#797587'
  outline-variant: '#c9c4d8'
  surface-tint: '#5f3ce4'
  primary: '#532cd8'
  on-primary: '#ffffff'
  primary-container: '#6c4cf1'
  on-primary-container: '#f0eaff'
  inverse-primary: '#c9beff'
  secondary: '#8f4e00'
  on-secondary: '#ffffff'
  secondary-container: '#fc9d41'
  on-secondary-container: '#6b3900'
  tertiary: '#00603b'
  on-tertiary: '#ffffff'
  tertiary-container: '#007b4e'
  on-tertiary-container: '#abffcd'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e6deff'
  primary-fixed-dim: '#c9beff'
  on-primary-fixed: '#1b0062'
  on-primary-fixed-variant: '#4616cc'
  secondary-fixed: '#ffdcc2'
  secondary-fixed-dim: '#ffb77a'
  on-secondary-fixed: '#2e1500'
  on-secondary-fixed-variant: '#6d3a00'
  tertiary-fixed: '#80fab9'
  tertiary-fixed-dim: '#62dd9e'
  on-tertiary-fixed: '#002111'
  on-tertiary-fixed-variant: '#005232'
  background: '#fcf8ff'
  on-background: '#1a1a28'
  surface-variant: '#e3e0f4'
typography:
  display:
    fontFamily: Inter
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  display-mobile:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 34px
    letterSpacing: -0.02em
  h1:
    fontFamily: Inter
    fontSize: 30px
    fontWeight: '700'
    lineHeight: 38px
    letterSpacing: -0.015em
  h1-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.015em
  h2:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  h3:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.005em
  h4:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: 0em
  body-lg-medium:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '500'
    lineHeight: 24px
    letterSpacing: 0em
  body-lg-regular:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: 0em
  body-md-medium:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0em
  body-md-regular:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
    letterSpacing: 0em
  caption-medium:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.01em
  caption-regular:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
    letterSpacing: 0.01em
  overline:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.06em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-mobile: 1rem
  margin: 2rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

# Shoppea design guide

Adapted from the supplied Vibrant Marketplace design system. The token table above preserves its scale. The rules below map those tokens to this storefront.

## Visual identity

Use the violet shopping bag and the Shoppea wordmark together in navigation. Keep the wordmark in Latin script in every locale. Use soft violet backgrounds and white surfaces. Reserve apricot for illustration details. The home illustration introduces product discovery. Lead with public browsing and new arrivals. Guest profile and cart actions open login.

| Use | Color |
| --- | --- |
| Primary buttons and brand | #6C4CF1 with white text |
| Hover and pressed | #5838D9 |
| Text links on light surfaces | #532CD8 |
| Selected option | #F1EDFF with #532CD8 text and violet border |
| Page and card | #FCF8FF and #FFFFFF |
| Text and supporting text | #191927 and #484555 |
| Divider and input edge | #EAEAF0 and #C9C4D8 |
| Success and error | #007B4E and #BA1A1A |

## Typography and languages

Use locally bundled Inter Variable for Latin, Noto Sans Myanmar and Noto Sans Thai for their respective scripts. Set the document language when the user switches. Use normal tracking for Burmese and Thai, with room above and below characters. Allow multi-line labels. Use 16px inputs, 14px labels and 12px supporting notes. Auth titles scale from 24 to 30px. The temporary landing headline may grow larger on wide displays.

Translate navigation, actions, validation and notifications. Preserve merchant text, account names, category labels, currency and other response values as supplied. Test mixed-script names even in English mode.

## Responsive layout

Start at 320px. Use an 8px spacing rhythm with 4px adjustments. Use 12–16px side margins on small screens, 24px on tablets and up to 32px on desktop. Cap the main container at 1360px. Navigation is at least 64px on phones and 72px on desktop. Allow wrapping before clipping controls.

Keep the browse action beside a compact illustration on phones. Switch to a split layout at 800px. Use a 24px radius for the welcome panel. Place login and registration in a single centered white card up to 460px wide, with a soft shadow, 20px radius and 16–36px padding.

## Authentication and feedback

- Keep language selection and a route home available before login. Replace the profile icon with the account name and logout control after login.
- Give Shopper and Merchant equal weight in one radio group. Support keyboard selection and a visible focus outline. Never offer admin registration.
- Keep labels visible above 48px inputs. Use 8px input radii, 12px action radii and a minimum 44px touch target. Include independent password visibility controls.
- Place errors next to their field. Announce submission errors and preserve entered values. Disable submission during requests. Use short top-center Sonner notifications for completion.
- Label demo forms clearly. Live merchant registration requires explicit server support. Account registration does not imply shop approval.

## Catalog and navigation

Use independent category controls for products and shops. Aim for two product columns on phones, three on tablets and four to five on desktop. Square product images, two-line names, variant-aware prices and stock status take priority. Use 8px white product cards and 12px shop cards with banner and logo. Keep shadows subtle and borders thin.

Use horizontal scroll snapping for category rows and the shop slider. Allow touch swipes and mouse dragging. Show arrow controls only above 800px on devices with a fine pointer. Disable autoplay for browsing lists. Respect reduced motion. Reserve image space during loading, provide useful alt text, and separate empty, loading and retry states. At 800px and below, show Home, Categories, Shops, Cart and Profile in a fixed bottom bar. Reserve space for the bar and the phone safe area.

Avoid unsupported ratings, promotional sections, popularity rankings and verification claims. Public browsing remains available to guests. Require a session for cart and purchase actions.

## Motion and custom dropdowns

Use the language picker as the visual reference for dropdowns. A rounded trigger opens a white floating panel with a subtle border and shadow. Give each option at least 52px of height. Show the selection with a violet badge and checkmark. Keep the highlighted option distinct from the saved selection. Arrow keys move the highlight, Enter or Space confirms, and Escape or an outside tap dismisses the panel.

Use short transitions for color, focus, and press feedback. On fine pointers, lift product cards by 4px and zoom the photo inside its frame. Stagger only the first six cards by 35ms each. Keep motion optional and disable transitions, entrance animations and smooth scrolling when reduced motion is requested.

## Catalog cards and paging

On wide screens, show four shops across the lavender section and five products per row below. Shop cards combine a wide cover, category label, overlapping logo, public product count, short description, three square previews and a full-width View Store action. Product cards use square images, a muted shop label, a two-line name, prominent pricing and a compact violet cart action. Only show a sale price and discount when the API confirms an active sale for the displayed variant.

Fetch the next product page near the bottom and the next shop page near the slider end. Keep existing cards visible, show progress while fetching, and offer a retry if a request fails.

## Product details

Use a vertical thumbnail rail and large main image beside a white purchase panel above 800px. Place the shop profile, description, specifications and more products from that shop below. On phones, use an edge-to-edge swipe gallery with an image counter, a compact header and a fixed total and cart bar above the safe area. Keep the selected color or option visible as text. Show the current variant’s price, availability and SKU. Only display sale pricing when the active variant has a lower sale price. Omit reviews, shipping promises, social counts and live payments until those services exist.

## Shop details

Overlap a square shop logo and profile with the cover. Use a white profile panel on desktop and a full-width cover on phones. Show the shop description and its shop categories. Use product categories for the swipeable image tiles and filters. Keep local search separate from marketplace search. Display four products across on desktop and two on phones, with a round add button above the fixed navigation.

## Landing carousel and directories

Crossfade the product, shop and merchant slides every 5 seconds. Use swipe gestures and three slide indicators. Disable autoplay for reduced motion. Fade and lift product and shop cards once within 64px of the viewport, with a 40ms stagger capped at 160ms. Keep category and listing rails under manual control.

Use a searchable directory with horizontal category filters for each catalog. Show three featured shop cards across on desktop and a touch-scrollable row on phones. Use a three-column shop grid with compact single-column cards on phones. Keep shop previews and new arrivals tied to the public catalog. Show a merchant invitation below the shop list.

## Account, cart and checkout

Keep a single editable delivery address beside the contact details. Group cart lines and delivery choices by shop. On desktop, put the order summary beside the items. On mobile, stack the sections and fix the total and checkout action above the safe area and navigation. Identify demo checkout before confirmation. Avoid unsupported payment forms, guarantees, vouchers and loyalty balances.
