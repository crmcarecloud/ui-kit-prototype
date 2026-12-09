// ESM náhrada za 'use-sync-external-store/shim'.
// Na Reactu 19 shim jen re-exportuje vestavěný hook — totéž děláme my.
// CJS balíček by v browserovém ESM bundle volal require('react').
export { useSyncExternalStore } from 'react';
export { useSyncExternalStore as default } from 'react';
