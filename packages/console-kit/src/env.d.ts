// Ambient declarations for source-distributed @euler-ui/console-kit.
//
// ConsoleShell imports './ConsoleLayout.css' and tableLayout imports
// './tableLayout.css'; those side-effect imports are resolved by the consuming
// app's bundler (Vite), not by tsc. Declare the module so type checking accepts
// them. Component source (.tsx) is compiled by the consumer's Vite, so this
// package ships no build output of its own.
declare module '*.css';
