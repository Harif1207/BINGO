// Lokasi Strategis Tempat Sampah Pintar di Palembang

export const PALEMBANG_LOCATIONS = [
  {
    id: 1,
    title: "MDP Super Store",
    description: "Titik Jemput: Parkiran Utama",
    latitude: -2.962734,
    longitude: 104.740054,
  },
  {
    id: 2,
    title: "UIGM", 
    description: "Titik Jemput: Gerbang Belakang",
    latitude: -2.962914,
    longitude: 104.740876,
  },
  {
    id: 3,
    title: "MTS Negeri 1 Palembang",
    description: "Titik Jemput: Area Kantin", 
    latitude: -2.963938,
    longitude: 104.742034,
  },
];
// Center koordinat Palembang untuk default map view
export const PALEMBANG_CENTER = {
  latitude: -2.9761,
  longitude: 104.7754,
  latitudeDelta: 0.15,
  longitudeDelta: 0.15,
};

// Kampus Universitas IGM / UIGM — peta demo dikunci ke area kampus (bukan seluruh kota).
// Koordinat = centroid tong `bin-igm-*` yang di-seed (migrasi 007) agar semua pin tampil.
export const UNIVERSITAS_IGM = {
  latitude: -2.96305,
  longitude: 104.74075,
  latitudeDelta: 0.01,
  longitudeDelta: 0.01,
  zoom: 16,
};
