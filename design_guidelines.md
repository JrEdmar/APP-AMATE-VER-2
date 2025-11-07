# Instituto AMATE - Design Guidelines

## Design Approach

**Selected System**: Material Design 3 (adapted for pet care context)

**Rationale**: This platform requires clear information hierarchy, robust data presentation, and reliability across multiple user roles (members, partners, admins). Material Design provides the comprehensive component library and strong visual feedback needed for complex membership management while maintaining approachability for pet owners.

**Core Principles**:
- **Clarity over decoration**: Information-dense interfaces need breathing room and clear hierarchy
- **Trust through consistency**: Members managing pet care need predictable, reliable patterns
- **Efficiency for all roles**: Streamlined workflows for members, partners, and administrators

---

## Typography

**Font Families**:
- **Primary**: Inter (Google Fonts) - body text, UI elements, data tables
- **Display**: Poppins (Google Fonts) - headings, section titles, emphasis

**Type Scale**:
- **Display**: text-4xl (36px) / font-bold - page headers, hero titles
- **H1**: text-3xl (30px) / font-semibold - section headers, dashboard titles
- **H2**: text-2xl (24px) / font-semibold - card headers, subsections  
- **H3**: text-xl (20px) / font-medium - component titles
- **Body Large**: text-base (16px) / font-normal - primary content, forms
- **Body**: text-sm (14px) / font-normal - secondary text, tables, metadata
- **Caption**: text-xs (12px) / font-normal - labels, helper text, timestamps

---

## Layout System

**Spacing Scale**: Use Tailwind units **4, 6, 8, 12, 16** for consistent rhythm
- Component padding: p-6 or p-8
- Section spacing: gap-8 or gap-12
- Page margins: px-4 md:px-8
- Card spacing: space-y-6

**Grid Structure**:
- **Member Dashboard**: Single column mobile, 2-column tablet (md:grid-cols-2), 3-column desktop (lg:grid-cols-3) for benefit cards
- **Admin Tables**: Full-width responsive tables with horizontal scroll on mobile
- **Partner Portal**: 2-column layout (sidebar navigation + main content area)

**Container Widths**:
- **Member screens**: max-w-7xl mx-auto
- **Forms/onboarding**: max-w-2xl mx-auto  
- **Admin panels**: Full width with internal max-w-7xl for content areas

---

## Component Library

### Navigation
**Member App**: Bottom tab bar (mobile) with 4 primary sections: Home, Benefits, Orders, Profile. Desktop: Top horizontal nav with same sections.

**Partner/Admin**: Persistent left sidebar (240px) with collapsible sections, top app bar showing user context and notifications.

### Cards
**Benefit Cards**: Elevated cards (shadow-md) with icon, title, usage stats, eligibility status badge, and CTA button. Use rounded-xl corners.

**Pet Cards**: Compact cards showing pet photo (circular avatar), name, species, and quick stats. Horizontal layout on mobile.

**Partner Listing Cards**: Grid cards with partner logo, name, service type badge, distance, and "View Details" button.

### Forms & Inputs
**Input Fields**: Material-style floating labels, border-2 focus states, helper text below. Full-width on mobile, max-w-md on desktop for text inputs.

**Select Dropdowns**: Custom-styled with Headless UI, showing clear selected state and dropdown indicator.

**Date Pickers**: Calendar overlay for appointment booking, showing available slots with visual differentiation.

### Data Display
**Usage Ledger**: Table with alternating row backgrounds, sticky header, showing date, benefit, partner, amount, status badge.

**Benefit Limits**: Progress bars showing consumption (e.g., "2/2 deliveries this month"), with clear visual indication when approaching limit.

**Statistics Dashboard**: Metric cards in grid layout showing key numbers (active members, pending appointments) with trend indicators.

### Badges & Status
**Membership Status**: Pill-shaped badges - Active (green), Pending (yellow), Suspended (red), Grace Period (orange).

**Eligibility Indicators**: Icon + text combinations - Check icon (eligible), Warning icon (near limit), X icon (not eligible).

### Buttons
**Primary Actions**: Solid buttons with rounded-lg, px-6 py-3, font-medium. Used for CTAs like "Book Appointment," "Subscribe."

**Secondary Actions**: Outlined buttons with same sizing for actions like "View Details," "Cancel."

**Icon Buttons**: Circular buttons (w-10 h-10) for actions like edit, delete, menu toggle.

### Modals & Overlays
**Appointment Confirmation**: Centered modal (max-w-md) with summary, QR code display, and action buttons at bottom.

**Benefit Details**: Slide-out drawer (right side, 400px) showing full benefit rules, usage history, and eligibility.

### Status Flows
**Onboarding Progress**: Stepper component showing 4 steps (Account → Pets → Payment → Confirmation) with visual progress indicator.

**Order Tracking**: Timeline visualization showing order stages with timestamps and status updates.

---

## Interactions & Animations

**Minimal Approach**: Use animations sparingly for feedback only:
- **Card Hover**: Subtle lift effect (translate-y-1 shadow-lg transition-all)
- **Button States**: Scale on press (active:scale-95)
- **Loading States**: Skeleton screens for data-heavy components (shimmering effect)
- **Success Feedback**: Brief check icon animation after successful actions
- **No**: Page transitions, parallax, scroll-triggered animations

---

## Icon System

**Library**: Heroicons (outline for navigation/secondary, solid for emphasis/status)

**Usage**:
- Navigation items: 24px outline icons
- Benefit categories: 32px solid icons with subtle background circles
- Status indicators: 16px inline icons
- Action buttons: 20px icons

---

## Responsive Behavior

**Breakpoints**:
- Mobile: < 768px (base styles)
- Tablet: md: 768px+ 
- Desktop: lg: 1024px+

**Mobile-First Patterns**:
- Bottom navigation instead of sidebar
- Full-width cards stacking vertically
- Hamburger menu for secondary navigation
- Simplified data tables (show essential columns only, expandable rows for details)

---

## Key Screens Structure

### Member Dashboard
- Header: Membership card (virtual card with QR code, status, validity)
- Quick Actions: 4 icon buttons (Book Appointment, Order Food, Teleorientation, Support)
- Benefits Grid: 3-column grid showing all available benefits with usage indicators
- Recent Activity: Compact list of last 5 transactions/appointments

### Partner Portal
- Sidebar: Navigation sections (Dashboard, Appointments, Price Table, Billing, Profile)
- Main Area: Today's appointments table, pending validations, earnings summary
- Check-in Tool: QR scanner interface with member eligibility display

### Admin Panel
- Multi-tab interface: Members, Partners, Benefits Rules, Reports
- Advanced filters and search for all data tables
- Bulk actions toolbar for member/partner management
- Visual KPI dashboard with charts (line graphs for growth, pie charts for benefit distribution)

---

## Images

**Hero Section** (Marketing/Landing Page):
- Full-width hero (h-96 on desktop, h-64 on mobile) featuring authentic photo of happy pet owner with dog/cat
- Image should convey trust and care - perhaps veterinary consultation or home setting
- Overlay: Semi-transparent dark gradient (from bottom) to ensure text readability
- Centered content: Headline "Cuidado completo para seu pet por R$ 29,90/mês" + CTA button with blurred background

**Pet Profile Images**:
- Circular avatars (96px) for pet photos in cards and profiles
- Placeholder: Paw print icon on soft background when no photo uploaded

**Partner Logos**:
- Square/rectangular logos (120x80px) in partner listing cards
- Grayscale on load, full color on hover for directory browsing

**Benefit Icons**:
- Custom illustrated icons for each benefit category (veterinary, delivery, grooming, etc.)
- Placed in circular containers with subtle background tint matching category

No decorative imagery elsewhere - keep focus on functional content and data clarity.