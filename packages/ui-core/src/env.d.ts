// Ambient declarations for source-distributed @euler/ui-core.
//
// theme.css is consumed via the package `exports` map (the app's CSS entry
// does `@import "@euler/ui-core/theme.css"`), not imported from a .tsx here.
// The declaration is kept for safety should any future core module import a
// stylesheet as a side effect.
declare module '*.css';
