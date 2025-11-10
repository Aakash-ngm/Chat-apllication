# Real-Time Chat Application Design Guidelines

## Design Approach
**System Selection**: Minimal Modern Interface inspired by Linear + Slack
**Rationale**: Utility-focused chat application requiring clarity, efficiency, and real-time communication. The design prioritizes information density and usability over visual flair.

## Core Design Principles
- **Minimal & Functional**: Clean interfaces with only essential elements
- **Information Clarity**: Prioritize message readability and user status visibility
- **Real-Time Feedback**: Clear visual indicators for typing, online status, and message delivery

---

## Typography System

**Font Family**: 
- Primary: 'Inter' via Google Fonts (400, 500, 600 weights)
- Monospace: 'Roboto Mono' for timestamps/metadata

**Hierarchy**:
- Page Titles: text-2xl font-semibold (24px)
- Section Headers: text-lg font-medium (18px)
- Message Text: text-base font-normal (16px)
- Metadata/Timestamps: text-sm font-normal (14px)
- Status Indicators: text-xs font-medium (12px)

---

## Layout System

**Spacing Units**: Tailwind units of 2, 4, 6, and 8 (p-2, m-4, gap-6, h-8, etc.)

**Container Strategy**:
- Login Page: max-w-md centered card
- Chat Interface: Full viewport height with fixed header/footer, scrollable middle
- Sidebar: Fixed width 240px (w-60) for online users

---

## Component Library

### 1. Login/Registration Page
**Layout**: Centered card on neutral background
- Card: max-w-md, rounded-lg, shadow-lg, p-8
- Header: Application title (text-2xl) + subtitle (text-sm)
- Form fields: Stacked vertically with gap-4
- Input styling: Rounded borders, p-3, w-full
- Buttons: Full-width primary action, text secondary link below
- Error messages: text-sm below inputs

### 2. Chat Interface Layout (Three-Section Design)

**Header Bar** (Fixed top):
- Height: h-16
- Contains: App logo/title, online user count, logout button
- Border bottom separator

**Main Content Area** (Flex container):

**A. Online Users Sidebar** (Left, fixed width):
- Width: w-60
- Background: Subtle contrast from main area
- User list items: p-3 with online indicator (green dot)
- Scrollable when user list exceeds viewport

**B. Message Area** (Flex-1, center):
- Scrollable chat history (flex-col-reverse for bottom-anchored)
- Message bubbles:
  - Own messages: Right-aligned, max-w-md
  - Other messages: Left-aligned, max-w-md
  - Padding: p-3, rounded-lg
  - Structure: Username (text-sm font-medium) → Message (text-base) → Timestamp (text-xs)
  - Spacing: gap-2 between messages, gap-4 between different users

**C. Message Input** (Fixed bottom):
- Height: Auto (min-h-16)
- Border top separator
- Input: Flex-1, p-3, rounded corners
- Send button: Fixed width, h-10, icon or text
- Typing indicator area: Above input, text-sm with animated dots

### 3. UI Components

**Buttons**:
- Primary: Solid background, px-6 py-2, rounded-md, font-medium
- Secondary: Border style, same dimensions
- Icon buttons: Square (h-10 w-10), rounded

**Input Fields**:
- Standard: p-3, rounded-md, border, w-full
- Focus state: Ring outline
- Error state: Red border

**Status Indicators**:
- Online dot: h-2 w-2, rounded-full
- Typing indicator: Three animated dots, text-sm
- Timestamp: text-xs, subtle styling

**User List Items**:
- Structure: Avatar/initials circle (h-8 w-8) + Username + Online dot
- Padding: p-3
- Hover state: Subtle background change

---

## Interaction Patterns

**Real-Time Updates**:
- Typing indicator: Appears below chat input, fades when inactive
- New message: Auto-scroll to bottom, subtle entry animation (optional fade-in)
- Online status: Instant dot color change (green/gray)

**Form Validation**:
- Inline error messages (text-sm, red tone)
- Disabled button states when form invalid
- Clear success feedback on registration

**Navigation**:
- No complex navigation needed
- Login → Chat (direct transition)
- Logout returns to login

---

## Responsive Behavior

**Desktop (lg: and above)**:
- Three-column layout maintained
- Sidebar visible at 240px

**Tablet (md:)**:
- Sidebar collapses to icon-only or toggleable overlay
- Chat area takes full width

**Mobile (base)**:
- Stack layout: Header → Messages → Input
- Online users accessible via overlay/modal
- Full-width message bubbles with max-w-prose

---

## Images

**No images required** for this application. Focus is on text-based communication and functional UI. Consider using:
- User initials in colored circles (generated programmatically)
- SVG icons from Heroicons for: logout, send, online status, menu toggle

---

## Accessibility

- Keyboard navigation for all interactive elements
- Tab order: Form inputs → Send button → User list
- ARIA labels for status indicators
- Sufficient contrast ratios (WCAG AA minimum)
- Focus visible states on all interactive elements

---

## Key Visual Characteristics

**Neutral Palette** (designer will select specific neutral tones):
- Distinct but subtle background for sidebar
- Clear message bubble distinction without harsh contrast
- Minimal use of accent for active states and notifications

**Minimalist Aesthetic**:
- No decorative elements
- Clean lines and generous whitespace
- Function over form - every element serves a purpose
- Consistent spacing rhythm (2, 4, 6, 8 units)

**Professional & Modern**:
- Rounded corners (rounded-md to rounded-lg)
- Subtle shadows for depth (shadow-sm to shadow-lg)
- Clean typography with excellent readability
- Purposeful micro-interactions without distraction