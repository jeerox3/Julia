# Overview

This is a romantic-themed flower mini-game collection built as a full-stack web application. The project features multiple pixel-art style games including flower matching, garden growing, memory games, and adventure modes. The application combines a React frontend with an Express backend, using PostgreSQL for data persistence and featuring a comprehensive game progress system with achievements and romantic messaging.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript and Vite for development and building
- **Styling**: Tailwind CSS with custom pixel-art theming and pink color palette
- **UI Components**: Radix UI primitives with custom shadcn/ui components
- **State Management**: Zustand for client-side state management with multiple stores
- **3D Graphics**: React Three Fiber and Drei for 3D rendering capabilities
- **Routing**: File-based routing with pages structure

## Backend Architecture  
- **Framework**: Express.js with TypeScript
- **Architecture Pattern**: RESTful API with modular route handling
- **Database Layer**: Drizzle ORM for type-safe database operations
- **Storage Interface**: Abstracted storage layer with in-memory implementation for development
- **Development Server**: Vite integration for hot module replacement in development

## Data Storage Solutions
- **Primary Database**: PostgreSQL with Neon Database serverless hosting
- **ORM**: Drizzle ORM with PostgreSQL dialect for type-safe queries
- **Schema Management**: Centralized schema definitions in shared directory
- **Local Storage**: Browser localStorage for game progress, achievements, and garden state
- **Session Management**: Express sessions with PostgreSQL session store

## Authentication and Authorization
- **User Management**: Basic user schema with username/password authentication
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple
- **Validation**: Zod schema validation for user inputs and data integrity

## Game Engine Components
- **Game State Management**: Multiple Zustand stores for different game aspects:
  - `useGame`: Core game lifecycle and phases
  - `useGameProgress`: Score tracking, achievements, and progress persistence  
  - `useFlowerGarden`: Virtual garden with collected flowers
  - `useAudio`: Sound management and muting controls
- **Game Logic**: Custom 2D game engine utilities for collision detection and movement
- **Pixel Art System**: Custom pixel art rendering and sprite management utilities
- **Progress System**: Achievement tracking with romantic messaging based on player progress

## External Dependencies

- **Database Hosting**: Neon Database serverless PostgreSQL
- **Font Loading**: Google Fonts integration via Fontsource (Inter font family)
- **Audio Support**: Native HTML5 Audio API for background music and sound effects
- **Development Tools**: 
  - Vite for fast development and building
  - ESBuild for server-side bundling
  - TypeScript for type safety across the stack
- **UI Framework**: Extensive Radix UI component library for accessible UI primitives
- **Utilities**: 
  - class-variance-authority for component variants
  - clsx and tailwind-merge for conditional styling
  - date-fns for date manipulation
  - nanoid for unique ID generation