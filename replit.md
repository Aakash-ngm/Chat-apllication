# Real-Time Chat Application

## Overview

A real-time chat application built with React, Express, WebSockets, and PostgreSQL. Users authenticate via Replit Auth, connect to a live chat room, and exchange messages instantly. The application features a minimal, Linear/Slack-inspired design with online user presence, typing indicators, and persistent message history.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18 with TypeScript, using Vite as the build tool and development server.

**UI Component System**: Shadcn/UI (Radix UI primitives) with Tailwind CSS for styling. Components follow the "New York" style variant with a neutral color scheme optimized for information density and clarity.

**Design Philosophy**: Minimal modern interface inspired by Linear and Slack. Prioritizes message readability, real-time feedback, and clean layouts. Uses Inter font family for body text and Roboto Mono for timestamps/metadata.

**State Management**: 
- TanStack Query (React Query) for server state management and caching
- Local React state for UI interactions and WebSocket connection state
- No global state management library (Redux/Zustand) - keeps complexity minimal

**Routing**: Wouter for lightweight client-side routing with two main routes:
- Landing page (unauthenticated users)
- Chat interface (authenticated users)

**Real-Time Communication**: Native WebSocket API for bidirectional messaging, typing indicators, and online presence updates.

### Backend Architecture

**Runtime**: Node.js with TypeScript, using tsx for development and esbuild for production builds.

**Framework**: Express.js with custom middleware for logging, JSON parsing, and request handling.

**Session Management**: Express-session with PostgreSQL session store (connect-pg-simple). Sessions persist across server restarts and handle user authentication state.

**WebSocket Server**: ws library running alongside Express HTTP server. WebSocket connections are authenticated by parsing session cookies and validating against stored session data.

**API Design**: RESTful endpoints for initial data loading (messages, user info) with WebSocket for real-time updates. This hybrid approach balances initial page load performance with live updates.

**Authentication Flow**:
1. User redirected to Replit OIDC provider
2. OAuth callback validates tokens and creates session
3. Session cookie enables both HTTP and WebSocket authentication
4. User data upserted to database on successful login

### Database Schema

**ORM**: Drizzle ORM with PostgreSQL dialect, using Neon serverless driver with WebSocket support.

**Tables**:
- `sessions`: Stores Express session data (required for Replit Auth)
- `users`: Stores user profiles from Replit Auth (id, email, name, profile image)
- `messages`: Chat message history with user references and timestamps

**Indexing Strategy**: Indexes on message creation time and user ID for efficient query performance when loading chat history.

**Data Model Patterns**:
- UUID primary keys using PostgreSQL's `gen_random_uuid()`
- Automatic timestamps (createdAt, updatedAt)
- Cascade deletes on user-message relationships
- Zod schema validation using drizzle-zod integration

### Real-Time Messaging Architecture

**Message Flow**:
1. User types in MessageInput component
2. On send, HTTP POST to `/api/messages` creates database record
3. Server broadcasts message via WebSocket to all connected clients
4. Clients receive and append message to local state
5. React Query cache invalidated to stay synchronized

**Typing Indicators**: Lightweight UDP-style notifications sent via WebSocket when user is actively typing. Server tracks typing state per user and broadcasts to other clients.

**Online Presence**: WebSocket connection/disconnection events trigger server to broadcast updated user lists. Clients maintain local state of online users displayed in sidebar.

**Connection Management**: Client automatically reconnects on WebSocket disconnection with exponential backoff. Connection state displayed in UI for user awareness.

## External Dependencies

### Authentication

**Replit Auth (OpenID Connect)**: Primary authentication mechanism. Users log in with Replit accounts, eliminating need for custom auth implementation.

- OAuth 2.0/OIDC flow with token refresh
- User claims include id, email, name, profile image
- Passport.js strategy for Express integration
- Requires `ISSUER_URL`, `REPL_ID`, and `SESSION_SECRET` environment variables

### Database

**Neon Serverless PostgreSQL**: Cloud-native PostgreSQL with WebSocket support for serverless environments.

- WebSocket-based connection pooling (required for Replit deployment)
- Configured via `DATABASE_URL` environment variable
- Drizzle ORM for type-safe queries and migrations

### UI Component Library

**Shadcn/UI + Radix UI**: Unstyled accessible component primitives styled with Tailwind CSS.

- Includes 40+ components (Avatar, Button, Card, Dialog, ScrollArea, etc.)
- Fully customizable through Tailwind config
- Accessible by default (ARIA attributes, keyboard navigation)

### Utilities

- **date-fns**: Date formatting for message timestamps
- **wouter**: Lightweight routing (~1KB vs React Router's 50KB+)
- **TanStack Query**: Server state caching and synchronization
- **Zod**: Runtime type validation for API payloads and database schemas
- **class-variance-authority + clsx**: Utility-first CSS variant management

### Development Tools

- **Vite**: Fast build tool with HMR and optimized production builds
- **TypeScript**: Static typing across client and server
- **Replit Vite Plugins**: Development banner, error overlay, and cartographer for Replit environment