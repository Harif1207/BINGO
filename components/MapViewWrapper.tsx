/**
 * Default / shared fallback (web-safe).
 * Metro uses MapViewWrapper.native.tsx on iOS/Android and
 * MapViewWrapper.web.tsx on web — both override this file.
 */
export { MapViewWrapper, Marker, Callout } from './MapViewWrapper.web';
