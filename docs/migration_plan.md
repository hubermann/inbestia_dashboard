# Migration Plan: SPA to Multi-Page Application with Rails and Ant Design

## Overview

This document outlines the plan to migrate the inBestia Dashboard from a Single Page Application (SPA) to a traditional Multi-Page Application (MPA) approach where Rails handles the routing directly. The migration will maintain the current Ant Design components and visual consistency across pages.

## Goals

- Convert from client-side routing to server-side routing with Rails
- Maintain the same visual layout and user experience
- Keep using Ant Design components
- Implement clean URL structure (e.g., `/analysis_dashboard` instead of `/#/analysis_dashboard`)
- Improve SEO and page load performance
- Make development more Rails-centric

## Technical Approach

### 1. Create a Common Layout Structure

- Implement a shared Rails layout that includes the Ant Design layout components
- Extract the sidebar, header, and footer into a standalone React component
- Configure the layout to highlight the active menu item based on current route

### 2. Bundle Structure

- Create separate JavaScript entry points for each page
- Set up a common layout bundle that loads on all pages
- Configure esbuild to handle multiple entry points

### 3. Page Migration Strategy

We'll migrate one page at a time, starting with simpler pages:
1. Dashboard (Home)
2. System Monitoring
3. Asset Analysis
4. Technical Indicators
5. Asset Comparison
6. Historical Data
7. Configuration

### 4. Smooth Navigation Experience

- Implement Turbo Frames to make page transitions feel smooth like a SPA
- Use proper cache headers to optimize performance

## Implementation Phases

### Phase 1: Setup (Days 1-2)

- Create the common layout component
- Configure esbuild for multiple entry points
- Implement base routing structure in Rails
- Set up the first page (Dashboard) as a proof of concept

### Phase 2: Core Pages Migration (Days 3-5)

- Migrate System Monitoring and Asset Analysis pages
- Refine the layout component as needed
- Implement proper data loading patterns

### Phase 3: Advanced Pages Migration (Days 6-7)

- Migrate more complex pages (Technical Indicators, Asset Comparison)
- Ensure components that need to share state work properly

### Phase 4: Finalization (Days 8-10)

- Migrate remaining pages
- Implement Turbo for smooth navigation
- Performance optimization and testing
- Documentation update

## Technical Details

### URL Structure

Current SPA URLs:
- `/#/`
- `/#/analysis`
- `/#/comparison`
- etc.

New Rails URLs:
- `/`
- `/asset_analysis`
- `/asset_comparison`
- `/technical_indicators`
- `/system_monitoring`
- `/configuration`

### Data Flow Changes

- Server will pre-load initial data in each controller action
- Data will be passed to React components via data attributes
- API endpoints will be maintained for dynamic data loading

### Components Communication

- Page-specific components will be self-contained
- Layout component will communicate with page components through data attributes
- localStorage will be used for persisting user preferences

## Testing Strategy

- Test each converted page individually
- Verify routes and navigation work correctly
- Ensure data loading pattern works properly
- Validate layout consistency across all pages

## Rollback Plan

If issues arise during migration:
- Each page can be reverted independently
- The SPA can continue running until all pages are successfully migrated
- We can maintain dual routing temporarily if needed

## Post-Migration Improvements

After successful migration, we can further enhance the application:
- Implement view caching for performance
- Add server-side rendering capabilities
- Improve SEO with proper meta tags
- Implement proper HTTP caching strategies
