# AI Development Rule Set for React Native Architect

This document serves as the **STRICT, UNAMBIGUOUS** constitution for all AI agents and engineers operating within this repository. Deviations from these rules are considered anti-patterns and are strictly forbidden.

## 1. Clean Code & Architecture Principles
- Components exceeding 150 lines **MUST** be flagged for SRP review — this is a threshold for scrutiny, not an automatic violation. Split only if the component is genuinely doing more than one job (e.g., mixing data-fetching, business logic, and presentation) — not merely because it's long (e.g., a single form with many fields is not itself an SRP violation).
- **ALWAYS** use `camelCase` for directories, variables, and functions. Use `PascalCase` strictly for React components and Types/Interfaces. 
- **NEVER** use Magic Numbers or Strings for non-design values (e.g., retry counts, debounce durations, pagination page size, timeout values). **ALWAYS** extract them into a dedicated `constants/` module.
- Design-related values (spacing, color, radius, typography) are **NOT** covered by this rule — they belong exclusively to the token system defined in Section 5 (`tailwind.config.js` / `theme.ts`). Referencing a raw hex or spacing number outside that system is a Section 5 violation, not a Section 1 one.
- **ALWAYS** keep business logic decoupled from UI components. Extract complex logic into custom hooks (`/source/hooks` or feature-specific hooks).
- **NEVER** use `any`. **ALWAYS** strictly type every variable, return type, and function parameter. Use `unknown` with type narrowing if the shape is truly dynamic.
- **ALWAYS** import `SafeAreaView` and related safe area hooks (like `useSafeAreaInsets`) strictly from `react-native-safe-area-context`. **NEVER** import `SafeAreaView` directly from the core `react-native` package.
- **ALWAYS** import and use icons strictly from `react-native-vector-icons`. **NEVER** use or import from `@expo/vector-icons`.

## 2. React & React Native Performance
- **NEVER** pass inline objects (e.g., `style={{ marginTop: 10 }}`) or inline arrays as props. **ALWAYS** use `StyleSheet.create` or `useMemo` to prevent unnecessary re-renders.
- **NEVER** pass anonymous functions directly as props to a component wrapped in `React.memo`. **ALWAYS** wrap such handlers in `useCallback`.
- **ALWAYS** wrap a function in `useCallback` when it's used inside another hook's dependency array (`useEffect`, `useMemo`, custom hooks) to avoid unnecessary re-runs.
- Outside these two cases (e.g., an inline `onPress` on a plain, non-memoized native component), `useCallback` is optional and should not be flagged in review — the identity stability has no consumer.
- **ALWAYS** wrap custom UI components in `React.memo` and provide an explicit `displayName`.
- **ALWAYS** use `FlashList` v2 for medium/large or dynamically-sized lists. **NEVER** pass v1-era sizing props (`estimatedItemSize`, `estimatedListSize`, `estimatedFirstItemOffset`) — v2 ignores them silently.
- **ALWAYS** provide `keyExtractor` with a stable, unique key derived from item identity — never array index.
- **NEVER** use FlatList-specific virtualization props (`getItemLayout`, `windowSize`, `initialNumToRender`) on FlashList. Tune recycling via `maxItemsInRecyclePool` only when profiling shows a need.
- **ALWAYS** type refs as `FlashListRef<T>`, not the deprecated `FlashList<T>`.
- **ALWAYS** use the `masonry` prop on `FlashList` for masonry layouts — `MasonryFlashList` is deprecated in v2.
- Reserve `FlatList` only for trivial, short, non-recycled lists where FlashList adds no value.
- **ALWAYS** colocate state as close to where it is used as possible. Do not lift state globally unless it is shared across completely separate module branches.

## 3. Expo Router
 
### 3.1 File-Based Routing Conventions
- **ALWAYS** place Expo Router entry points and layouts inside `/app`. **NEVER** place business logic, complex UI components, or state management inside `/app`.
- **ALWAYS** implement the actual screen UI inside `/source/features/[feature]/screens` and import it into the `/app` wrapper — the `/app` file should contain little more than an import and an export.
- **ALWAYS** treat expo-router's special file/directory syntax (`[param].tsx`, `[...slug].tsx`, `(group)`, `_layout.tsx`, `+not-found.tsx`) as a framework-mandated exception to the `camelCase` naming rule in Section 1. **NEVER** rename or "correct" these segments to camelCase — doing so breaks routing.
### 3.2 Layout Hierarchy & Responsibility
- **ALWAYS** restrict the root `_layout.tsx` to global, app-wide providers only: `QueryClientProvider`, theme provider, `SafeAreaProvider`, `GestureHandlerRootView`, and the root `Stack`/navigator declaration.
- **NEVER** perform data fetching, business logic, or complex derived state inside any `_layout.tsx`. Layout files configure navigators (`Stack`, `Tabs`, `Drawer`) and route-group-level guards — nothing else.
- **ALWAYS** scope nested `_layout.tsx` files to their route group's concerns only (e.g., `(auth)/_layout.tsx` configures the auth stack and its guard; `(tabs)/_layout.tsx` configures tab bar options). **NEVER** let a nested layout reach into unrelated feature state.
### 3.3 Auth & Route Guards
- **ALWAYS** centralize auth-guard logic at the route-group `_layout.tsx` level (e.g., via `Stack.Protected` or a single reactive check bound to the Zustand auth store). **NEVER** duplicate auth checks inside individual screens.
- **NEVER** gate access with imperative `useEffect` + `router.replace` chains scattered across multiple screens. Guard logic MUST be driven reactively by session state, not repeated manually per screen.
- **ALWAYS** redirect unauthenticated users at the group boundary (e.g., `(auth)` vs `(tabs)`), not deep inside a leaf screen after it has already started rendering.
### 3.4 Route Parameters & Type Safety
- **ALWAYS** use strongly typed routes when navigating with Expo Router (`router.push('/(auth)/login')`).
- **ALWAYS** enable Expo's typed routes configuration (`app.json` / `app.config.ts`) so `router.push` / `router.replace` are checked against generated `Href` types. **NEVER** suppress a route-typing error with `as any` or `as Href` casts used to bypass a genuine mismatch — fix the route reference instead.
- **ALWAYS** validate/parse values returned by `useLocalSearchParams()` through a schema (e.g., `zod`) before use. **NEVER** pass a raw route param (which is always `string | string[] | undefined`) directly into business logic, API calls, or as a typed ID.
### 3.5 Error & Not-Found Boundaries
- **ALWAYS** define a `+not-found.tsx` (or feature-scoped error boundary) for each top-level route group. A crash or invalid route within one segment MUST NOT take down the entire navigation stack.
- **ALWAYS** treat non-fatal in-screen errors (e.g., a failed sub-component render) as recoverable at the component level first; only fall back to a route-level error boundary when the screen itself cannot continue.
### 3.6 Presentation Patterns
- **ALWAYS** use `options={{ presentation: 'modal' }}` for screens that represent a temporary, out-of-context flow (e.g., full-screen editors, setup wizards, confirmation flows).
- **ALWAYS** keep screens that are part of the primary navigation flow on the default `'card'` presentation. **NEVER** mix presentation styles for the same conceptual flow without explicit reason (e.g., don't make one wizard step a modal and the next a card).
### 3.7 Environment Variables & Deep Linking
- **ALWAYS** prefix client-safe environment variables with `EXPO_PUBLIC_`. **NEVER** expose sensitive secrets (like private API keys) in the JS bundle. Use secure backend proxying for sensitive keys.
- **ALWAYS** manage external deep links and OAuth redirect URIs through `app.json`'s `scheme` field and `expo-linking`, sourced from `EXPO_PUBLIC_`-prefixed environment variables. **NEVER** hardcode a callback URL inline in a screen or service file.
- **ALWAYS** resolve incoming deep links to a route via a single, centralized linking configuration — not ad hoc parsing scattered across multiple files.

## 4. State Management Synergy (Zustand + TanStack Query)

### 4.1 Server State vs Client State Boundary
- **NEVER** duplicate server state in Zustand. **ALWAYS** use TanStack Query for data fetching, caching, and server state. Zustand is strictly for client-only state (e.g., active tabs, dark mode toggle, local session flags).
- **NEVER** store a `QueryClient` instance, a query result, or any server-fetched entity inside a Zustand store — including "caching it for convenience." If a value can be derived from a query, derive it at the point of use via `useQuery`/`useQueryClient`, not by copying it into Zustand on fetch success.

### 4.2 Query Key Factories
- **ALWAYS** declare TanStack Query keys using a centralized, strongly typed factory object, structured hierarchically — not as flat arrays:
  ```ts
  export const todoKeys = {
    all: ['todos'] as const,
    lists: () => [...todoKeys.all, 'list'] as const,
    list: (filters: TodoFilters) => [...todoKeys.lists(), filters] as const,
    details: () => [...todoKeys.all, 'detail'] as const,
    detail: (id: string) => [...todoKeys.details(), id] as const,
  };
  ```
- **NEVER** hand-write query keys inline (e.g., `['todos', id]`) outside the factory. Every `useQuery`, `useMutation` cache interaction, and `invalidateQueries` call MUST reference the factory.
- **ALWAYS** colocate a feature's key factory in that feature's `queries/` or `api/` directory, exported alongside its query/mutation hooks — not in a single global file shared across unrelated features.

### 4.3 Cache Update Strategy: `setQueryData` vs `invalidateQueries`
- **ALWAYS** use `queryClient.setQueryData` for optimistic, client-computable updates where the resulting shape is fully known from the mutation input (e.g., toggling a boolean field, appending a locally-constructed item).
- **ALWAYS** use `queryClient.invalidateQueries` when the mutation has server-computed side effects the client cannot predict (e.g., re-sorted lists, computed aggregates, denormalized fields on other entities).
- **NEVER** call both `setQueryData` and a broad `invalidateQueries` for the same mutation as a "safety net." Pick one per affected query key; redundant invalidation causes duplicate network requests and defeats the purpose of the optimistic update.
- **ALWAYS** scope `invalidateQueries` to the narrowest key the mutation actually affects (e.g., `todoKeys.list(filters)`, not `todoKeys.all`) unless the mutation is known to affect every list variant.

### 4.4 Optimistic Updates & Rollback
- **ALWAYS** implement optimistic mutations using the full `onMutate` / `onError` / `onSettled` triplet — never `onMutate` alone:
  - `onMutate`: cancel in-flight queries for the affected key (`queryClient.cancelQueries`), snapshot the previous cache value, apply the optimistic update, and return the snapshot as context.
  - `onError`: roll back to the snapshot from `onMutate`'s returned context. **NEVER** leave the optimistic value in place on failure.
  - `onSettled`: invalidate or refetch the affected key regardless of success/failure, to reconcile with server truth.
- **NEVER** apply an optimistic update without a corresponding rollback path. If a mutation's result cannot be safely predicted or rolled back, do not optimistically update — show a pending/loading state instead.

### 4.5 Dependent & Conditional Queries
- **ALWAYS** gate dependent queries with the `enabled` option (e.g., `enabled: !!userId`) when a query requires data produced by another query or by route params.
- **NEVER** trigger a dependent fetch via `useEffect` + manual `refetch()`/`queryClient.fetchQuery()` chains. This is the query-layer equivalent of the imperative auth-guard anti-pattern forbidden in Section 3.3, and must be rejected for the same reason: it bypasses reactive cache/query-state tracking.

### 4.6 QueryClient Configuration
- **ALWAYS** define a single `QueryClient` instance with explicit default `staleTime`, `gcTime`, and `retry` behavior in one centralized `queryClient.ts` (or equivalent) file. **NEVER** let default values fall back to library defaults implicitly across the app.
- **ALWAYS** override defaults per-query only with an inline comment justifying the deviation (e.g., `staleTime: 0 // must always reflect live inventory count`). An unexplained per-query override MUST be rejected in review.

### 4.7 Zustand Store Structure & Selectors
- **ALWAYS** export Zustand stores as custom hooks from a `.store.ts` file.
- **NEVER** consume a Zustand store by destructuring the entire state (e.g., `const { a, b, c } = useStore()`) in a component that only needs a subset. **ALWAYS** use atomic selectors (`useStore((s) => s.a)`) or `useShallow` for multi-field reads, to avoid re-rendering on unrelated state changes.
- **NEVER** let one Zustand store directly import or reach into another store's internal state. Cross-store coordination MUST happen at the component/hook level, or via a dedicated orchestration hook — not store-to-store coupling.

### 4.8 Persistence Boundary
- **NEVER** use Zustand's `persist` middleware for any field containing tokens, PII, or other sensitive data — this includes persisting to `AsyncStorage` as a `persist` backend. Sensitive data MUST go through `expo-secure-store`/`react-native-keychain` per Section 6, managed outside the Zustand store's persisted slice.
- **ALWAYS** explicitly `partialize` a `persist`-enabled store to whitelist only the non-sensitive fields intended for persistence. **NEVER** persist a store's full state by default.

## 5. Styling Conventions (NativeWind Architecture)
- **ALWAYS** use `className` via NativeWind for styling React Native components. **NEVER** use `StyleSheet.create` for standard, static UI styling.
- **CONDITIONALLY** use `StyleSheet.create` ONLY when the style is consumed by a native-thread API that NativeWind/`className` cannot drive — most notably `react-native-reanimated` (`useAnimatedStyle`, worklet-driven styles) and `react-native-gesture-handler`-linked transforms. This exception does **NOT** extend to static or purely declarative UI, regardless of perceived complexity. Any `StyleSheet` usage outside this scope MUST be rejected in code review.
- **ALWAYS** define `StyleSheet.create` calls at module scope (top-level, outside the component body). **NEVER** create style objects inline inside JSX (e.g., `style={{ transform: [...] }}`) or inside the render body.
- **ALWAYS** define all design tokens (colors, spacing, typography, border radii) strictly inside `tailwind.config.js`. When a `StyleSheet` fallback is unavoidable (per the rule above), reference the same design tokens via a shared `theme.ts`/tokens module imported into both `tailwind.config.js` and the `StyleSheet` — **NEVER** hardcode hex colors or arbitrary spacing values.
  - **NOTE:** NativeWind resolves `className` values (including dark mode / theme changes) through its own runtime, while `StyleSheet` values are static and resolved once. Colors/tokens consumed via `StyleSheet` will **NOT** automatically update on theme or dark-mode toggle. Any `StyleSheet`-driven style that depends on theme MUST explicitly subscribe to the theme/color-scheme state and be memoized accordingly (e.g., `useMemo` keyed on `colorScheme`).
- **ALWAYS** use utility libraries like `clsx` and `tailwind-merge` (often combined as a `cn()` utility function) when constructing dynamic or conditional `className` strings.
- **ALWAYS** restrict true inline `style={{}}` usage ONLY for values that must be computed at render/frame time and cannot live in a static `StyleSheet` object (e.g., `Animated.Value`-driven transforms, dynamic layout measurements from `onLayout`).
  - When combining static and animated styles, **ALWAYS** compose them as an array with the animated style LAST: `style={[staticStyles.base, animatedStyle]}`. **NEVER** place `animatedStyle` before static styles — Reanimated's per-frame output can be overridden by static values that follow it in the array.
- **NEVER** use web-only Tailwind classes that are unsupported by React Native's Yoga layout engine (e.g., strict CSS grid, complex pseudo-elements). Stick to Flexbox-based layouts.
- **ALWAYS** ensure all reusable custom UI components (like Buttons or Cards) accept a `className` prop and pass it down correctly to the underlying root element.

## 6. Security & Storage
- **ALWAYS** use `expo-secure-store` or `react-native-keychain` for sensitive data (e.g., JWT tokens, PII).
- **NEVER** log sensitive information, auth tokens, or entire API responses to the console in production environments.
- **ALWAYS** handle token rotation via the established Ky hooks (`beforeRequest` / `afterResponse`) and singleton `ApiClient`. **NEVER** use Axios.