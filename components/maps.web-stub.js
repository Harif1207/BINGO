/**
 * Metro stub for react-native-maps on web.
 * Real maps only load on native via MapViewWrapper.native.tsx.
 */
const React = require('react');
const { View, Text } = require('react-native');

function MapView({ style, children }) {
  return React.createElement(
    View,
    {
      style: [
        {
          flex: 1,
          backgroundColor: '#072e1c',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 16,
        },
        style,
      ],
    },
    React.createElement(
      Text,
      { style: { color: '#fff', fontWeight: '700', marginBottom: 8 } },
      'Peta (Web)'
    ),
    React.createElement(
      Text,
      { style: { color: '#9CA3AF', fontSize: 12, textAlign: 'center' } },
      'Gunakan Android/iOS untuk peta penuh'
    ),
    children
  );
}

function Marker() {
  return null;
}

function Callout({ children }) {
  return React.createElement(View, null, children);
}

module.exports = MapView;
module.exports.default = MapView;
module.exports.Marker = Marker;
module.exports.Callout = Callout;
module.exports.PROVIDER_GOOGLE = 'google';
module.exports.PROVIDER_DEFAULT = 'default';
