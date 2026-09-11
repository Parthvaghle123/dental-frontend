# FRONTEND CONTEXT & ARCHITECTURE REFERENCE

## 1. Project Overview
- **Application Name**: DentCare360 / Dental ERP Frontend
- **Repository Path**: `d:\Dental ERP\dental-frontend`
- **Framework**: Next.js 16 (App Router) + React 19
- **Backend Service**: NestJS + PostgreSQL / Sequelize (running at `http://localhost:7000/api/v1`)
- **Primary Goal**: Multi-tenant, multi-branch Dental Clinic ERP offering end-to-end clinic operations (patient onboarding, clinical charting, treatment planning, appointment scheduling, billing, finance, hiring, and dynamic clinic website generation).

---

## 2. Technology Stack & Key Libraries

| Category | Technology / Package | Purpose |
| :--- | :--- | :--- |
| **Framework** | `next` (16.2.9), `react` (19.2.4), `react-dom` | Core React App Router framework |
| **Styling** | `tailwindcss` (^4), `@tailwindcss/postcss`, `tw-animate-css` | Styling and responsive design tokens |
| **UI Components** | `@base-ui/react`, `shadcn`, `class-variance-authority`, `clsx`, `tailwind-merge` | Headless accessible components & utility classes |
| **Icons & Motion** | `lucide-react`, `framer-motion` | Micro-animations and iconography |
| **Data Fetching & Cache** | Custom `APICache` (localStorage) + `apiFetch` in `lib/api.js`, `swr` | Client API calls, auto token refresh, client cache invalidation |
| **Charts & Analytics** | `recharts` | Financial reporting, revenue breakdown, P&L trend charts |
| **Dates & Scheduling** | `date-fns`, custom slot calculation utils (`lib/slot-utils.js`) | Appointment calendar, slot grid, date formatting |
| **Drag & Drop** | `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` | Drag-and-drop reordering for website builder and workflow cards |
| **Toasts & Modals** | `sonner` | Toast notifications and alerts |
| **Cookies** | `js-cookie` | Auth token and user preference persistence across client & SSR |

---

## 3. Environment & Network Configuration

- **File**: `dental-frontend/.env`
  - `NEXT_PUBLIC_API_URL=http://localhost:7000/api/v1`
  - `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSyD6d3nOQVtq183ooHyYCIzC1DiltwtEomw`
  - `RAZORPAY_KEY_ID=rzp_test_RyD51PUu7zxXev`

### API Architecture (`lib/api.js`)
1. **JWT & Session Lifecycle**:
   - Stores `access_token` (expires in 15 mins) and `refresh_token` (expires in 7 days) in browser cookies.
   - Decodes JWT via `decodeJwt(token)` to extract `user_id` / `sub`.
   - On encountering a `401 Unauthorized`, `apiFetch` automatically calls `POST /auth/refresh`, updates the cookie tokens, and transparently retries the original request.
   - If refresh fails, it flushes cookies/storage and redirects to `/`.
2. **Client-Side APICache**:
   - Caches `GET` requests in `localStorage` with `dc_api_cache_` prefix.
   - Cross-resource cache invalidation: Mutations to `appointments`, `patients`, or `finance` invalidate dashboard stats and schedule caches.
3. **Plan Limiting (403 Handler)**:
   - When a 403 status code is returned indicating plan limit restrictions, `apiFetch` dispatches a browser event: `plan_limit_reached`.
   - The `<PlanLimitModal />` component listens to this event to prompt subscription upgrades.

---

## 4. Roles, Permissions & Multi-Branching

### User Roles
- `OWNER`: Master administrator of the clinic organization. Has access to all branches, full financials, clinic settings, branch setup, doctor schedules, staff, and catalog.
- `BRANCH_ADMIN`: Manages specific assigned branches and staff/finances tied to those branches.
- `DOCTOR`: Clinical interface — dashboard, assigned patients, clinical notes, dental charting, treatment plans, prescriptions, and appointments.
- `RECEPTIONIST`: Front-desk operations — patient registration, calendar booking, appointment check-ins, invoice generation, and recording payments.
- `MAIN_ADMIN`: Super admin portal managing dental clinic tenants, SaaS plans, user accounts, and system support tickets.

### Feature Access Control (`hooks/useFeatureAccess.js`)
- Subscription features stored in cookie `allowed_features`.
- Keys:
  - `consultation_mgmt`: Patients, consultations, dental chart, treatment plans.
  - `finance_mgmt`: Income, expenses, P&L reports.
  - `staff_mgmt`: Staff list, doctor schedule management, hiring.
  - `branch_management`: Multi-branch configurations.
  - `settings_access`: Catalog and medical conditions master.
  - `website`, `one_page_website`, `website_appointment_booking`: Clinic landing page builder and online booking.
- `MAIN_ADMIN` automatically bypasses all feature locks.

### Multi-Branch Architecture
- The active branch is selected from the header/sidebar switcher dropdown (`GET /branches`).
- Stored in app state / cookies and appended as `branch_id` query parameter across patient, appointment, financial, and settings queries.

---

## 5. Complete Routing & Page Directory Map

```
app/
├── (public / auth)
│   ├── page.js                        # Marketing / Landing page
│   ├── login/page.jsx                 # OTP authentication (send OTP -> verify OTP)
│   ├── register/page.jsx              # Clinic registration & primary branch setup
│   ├── accept-invite/page.jsx         # Staff invite token acceptance & passwordless setup
│   ├── pricing/page.jsx               # SaaS subscription tiers & plan checkout
│   └── [domain]/page.jsx              # Dynamic multi-tenant clinic subdomain website
│
├── dashboard/ (Protected Clinic Hub - wrapped by DashboardLayout & Sidebar)
│   ├── page.jsx                       # Doctor / Clinic Today overview & quick appointment actions
│   │
│   ├── patients/
│   │   ├── page.jsx                   # Patient directory, search, filter by branch, register modal
│   │   └── [id]/page.jsx              # Patient 360 HUB:
│   │       ├── Balance Summary Card (Billed, Paid, Pending)
│   │       ├── Tab 1: Consultations (List, history, New Consultation drawer)
│   │       ├── Tab 2: Treatment Plans (Active/Completed plans, phase progress)
│   │       ├── Tab 3: Appointments (Past and upcoming appointments, slot booking)
│   │       ├── Tab 4: Invoices (Invoices list, payment status, Create Invoice modal)
│   │       ├── Tab 5: Medical History (Conditions, allergies, systemic illnesses)
│   │       └── Tab 6: Prescriptions (Active prescriptions, dosage, print action)
│   │
│   ├── consultations/[id]/page.jsx    # Consultation Studio:
│   │   ├── Tab A: Clinical Notes (Chief complaint, findings, diagnosis, follow-up)
│   │   ├── Interactive Dental Chart (Adult 32-teeth / Pediatric 20-teeth condition tagging)
│   │   ├── Tab B: Prescription Creator (Medicine catalog, 1-0-1 dosages, meal timings)
│   │   ├── Tab C: Documents / Radiography (Cloudinary X-rays, STL, photo viewer)
│   │   ├── Create Treatment Plan Modal
│   │   └── Complete Consultation Workflow (locks consultation to read-only)
│   │
│   ├── treatment-plans/[id]/page.jsx  # Multi-phase Treatment Plan Tracker:
│   │   ├── Cost summary (total, discounts, final cost, paid, pending)
│   │   ├── Phase breakdown with procedure linking
│   │   ├── Mark phase complete & book appointment per phase
│   │   └── Add dynamic phase modal
│   │
│   ├── appointments/page.jsx          # Clinic Calendar & Scheduling:
│   │   ├── Tab A: Today's Schedule (Grouped by Doctor, Status pills: SCHEDULED, CONFIRMED, IN_PROGRESS, COMPLETED, NO_SHOW, CANCELLED)
│   │   ├── Tab B: All Appointments (Date range filters, doctor filter, search)
│   │   ├── Book Appointment Modal (Dynamic slot generator from doctor schedule)
│   │   └── Reschedule Appointment Modal
│   │
│   ├── invoices/[id]/page.jsx         # Invoice Detail & Accounting:
│   │   ├── Line items breakdown (Procedures, consultations, discounts, GST)
│   │   ├── Payment summary (Paid, pending)
│   │   ├── Payment history ledger
│   │   ├── Record Payment modal (Cash, UPI, Card, Net Banking, Cheque)
│   │   └── Cancel invoice action
│   │
│   ├── finance/page.jsx               # Clinic Accounting & P&L (OWNER/BRANCH_ADMIN):
│   │   ├── Tab A: Income Report (Total revenue, payment mode distribution, daily trend)
│   │   ├── Tab B: Expenses List & Categorization (Rent, lab bills, salaries, utilities)
│   │   ├── Tab C: P&L Report (Revenue vs Expenses vs Net Margin comparison)
│   │   └── Tab D: Log Expense Modal (Custom categories, receipt attachments)
│   │
│   ├── settings/                      # Clinic Settings & Configuration:
│   │   ├── page.jsx                   # General organization profile, owner details, plan status
│   │   ├── branches/page.jsx          # Branch CRUD, addresses, contact details
│   │   ├── staff/page.jsx             # Staff directory, role assignments, invite staff modal
│   │   ├── doctors/page.jsx           # Doctor clinical profiles, qualifications, weekly shift schedules & slot intervals
│   │   ├── catalog/page.jsx           # Procedure master catalog, standard fees, estimated duration
│   │   └── medical-conditions/page.jsx# Pre-configured medical conditions master list
│   │
│   ├── internships/page.jsx           # Dental Clinic Hiring & Intern Applicant Pipeline
│   ├── website/page.jsx               # Clinic Website CMS (hero, services, team, reviews, booking widget)
│   └── support/page.jsx               # Internal helpdesk and support ticketing
│
├── admin/ (Super Admin Portal)
│   ├── dashboard/                     # Platform-wide tenant stats & subscription revenue
│   ├── users/                         # Tenant clinic users & active organizations
│   ├── plans/                         # SaaS subscription plans management
│   └── support/                       # Tenant support queue
│
├── prescriptions/[id]/page.jsx        # Print-optimized medical prescription view
├── print/invoice/[id]/page.jsx        # Print-optimized official tax invoice view
└── website/preview/page.jsx           # Real-time preview of clinic landing page
```

---

## 6. Key Components Breakdown (`components/`)

- **`components/sidebar.jsx`**: Responsive, collapsible sidebar featuring clinic branding, branch switcher, navigation items filtered by `hasAccess()`, role badge, and active subscription plan badge.
- **`components/dashboard/dashboard-content.jsx`**: High-performance dashboard showing today's appointments, doctor queues, status change buttons (`Confirm`, `Start`, `Complete`, `No Show`, `Cancel`), and quick stats.
- **`components/patients/`**:
  - `register-patient-dialog.jsx`: Full patient intake modal with auto-age calculation and branch assignment.
  - `edit-patient-dialog.jsx`: Patient profile and contact editor.
  - `tabs/dental-history-tab.jsx`: Dental chart historical summary.
  - `tabs/medical-history-tab.jsx`: Medical conditions and systemic alerts.
  - `tabs/prescriptions-tab.jsx`: Prescriptions list with quick print trigger.
- **`components/appointments/`**:
  - `book-appointment-dialog.jsx`: Doctor, branch, date selection with live slot calculation (`/appointments/slots`).
  - `reschedule-dialog.jsx`: Slot reassignment modal.
  - `appointment-info-modal.jsx`: Quick inspection card for calendar events.
- **`components/finance/`**:
  - `income-tab.jsx`, `expenses-tab.jsx`, `profit-loss-chart.jsx`, `log-expense-tab.jsx`.
- **`components/treatment-plans/`**:
  - `create-plan-dialog.jsx`, `multi-select-teeth-dropdown.jsx`.
- **`components/invoices/`**:
  - `create-invoice-dialog.jsx`: Dynamic procedure line-item builder with catalog lookup.
- **`components/website/Renderer.jsx`**: Dynamic section renderer for the clinic landing page.

---

## 7. API Integration Contract (`dental-backend`)

All backend endpoints are built and active in `dental-backend`:
- **Auth**: `/auth/send-otp`, `/auth/verify-otp`, `/auth/register`, `/auth/refresh`, `/auth/logout`, `/auth/me`, `/auth/invite-staff`, `/auth/accept-invite`, `/invite/:token`
- **Branches & Org**: `/branches`, `/organization/me`
- **Staff & Doctors**: `/staff`, `/doctors/:id/profile`, `/doctors/:id/schedules`, `/doctors/:id/leaves`
- **Catalog**: `/catalog` (GET, POST, DELETE with soft delete support)
- **Patients**: `/patients`, `/patients/:id`, `/patients/:id/pending-balance`, `/patients/:id/medical-conditions`
- **Consultations**: `/consultations`, `/consultations/:id`, `/consultations/:id/dental-chart`, `/consultations/:id/documents`, `/consultations/:id/complete`
- **Treatment Plans**: `/treatment-plans`, `/treatment-plans/:id`, `/treatment-plans/:id/phases`, `/treatment-plans/:planId/phases/:phaseId/complete`
- **Appointments**: `/appointments`, `/appointments/today`, `/appointments/slots`, `/appointments/:id`, `/appointments/:id/status`, `/appointments/:id/reschedule`
- **Invoices & Billing**: `/invoices`, `/invoices/:id`, `/invoices/:id/payments`, `/invoices/:id/cancel`
- **Prescriptions**: `/prescriptions`, `/prescriptions/:id`
- **Finance**: `/finance/expense-categories`, `/finance/expenses`, `/finance/reports/income`, `/finance/reports/expenses`, `/finance/reports/pl`
- **Upload**: `/upload/file` (Cloudinary multipart/form-data upload)
- **Website CMS**: `/website/content`, `/website/publish`
- **Subscription**: `/subscription/current`, `/subscription/plans`, `/subscription/verify`

---

## 8. Conventions & Best Practices for New Modules

1. **Routing**: Create pages under `app/dashboard/<module-name>/page.jsx` to automatically inherit `DashboardLayout`, navigation, and auth checks.
2. **API Requests**: Always use `apiFetch` from `@/lib/api`. Avoid raw `fetch` or `axios` so token refresh and cache invalidation work seamlessly.
3. **Cache Invalidation**: When performing `POST`, `PUT`, `PATCH`, or `DELETE`, invoke `globalApiCache.invalidate("/<endpoint>")` or pass `{ skipCache: true }` if real-time freshness is required.
4. **Permissions**: Wrap features with `useFeatureAccess()` from `@/hooks/useFeatureAccess` to enforce subscription tier limits and prevent plan bypass.
5. **Read-Only Mode**: Respect the `is_read_only` cookie (for expired trials) by disabling mutating buttons and displaying appropriate alerts.
6. **Design System**: Use Tailwind v4 styling with consistent slate/blue accents, standard button variants, and `sonner` toasts for success/error feedback.
