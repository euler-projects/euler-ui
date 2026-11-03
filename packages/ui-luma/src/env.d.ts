// Ambient declarations for source-distributed @euler/ui-luma.
//
// theme-luma.css is consumed via the package `exports` map (the app's CSS entry
// does `@import "@euler/ui-luma/theme-luma.css"`), not imported from a .tsx here.
// The declaration is kept for safety should any future luma module import a
// stylesheet as a side effect.
declare module '*.css';
