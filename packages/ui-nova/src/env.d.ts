// Ambient declarations for source-distributed @euler/ui.
//
// CSS side-effect imports (e.g. `import './theme.css'`) are resolved by the
// consuming app's bundler (Vite), not by tsc. Declare the module so type
// checking accepts these imports without pulling in a bundler-specific types
// package. Component source (.tsx) is compiled by the consumer's Vite, so this
// package ships no build output of its own.
declare module '*.css';
