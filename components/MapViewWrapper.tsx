/**
 * Shared entry — Leaflet OSM via WebView (no Google Maps).
 * Native Metro also uses MapViewWrapper.native.tsx → same Leaflet impl.
 * Web uses MapViewWrapper.web.tsx placeholder.
 */
export { MapViewWrapper, Marker, Callout } from './MapViewWrapper.leaflet';
export type { MapViewWrapperProps, MapBinInput } from './MapViewWrapper.leaflet';
