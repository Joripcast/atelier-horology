export const LIVELY_INFO_TEMPLATE = {
  AppVersion: '1.2.0',
  Title: 'Atelier Horology — Artistic Analog Clock',
  Thumbnail: 'thumbnail.jpg',
  Preview: 'preview.gif',
  Desc: 'Jam analog artistik vektor presisi dengan desain modular yang dapat disesuaikan ukuran dan posisinya.',
  Author: 'Abid Zhorif',
  License: 'MIT',
  Contact: '',
  Type: 1,
  FileName: 'index.html',
  Arguments: '',
  IsAbsolutePath: false,
};

/**
 * Generates LivelyProperties.json synchronized with the design catalog.
 */
export function buildLivelyProperties(catalog) {
  const defaultAccent = catalog[0]?.defaultAccentColor ?? '#14B8A6';
  return {
    designIndex: {
      type: 'dropdown',
      value: 0,
      text: 'Desain Jam',
      items: catalog.map((design) => design.name),
    },
    clockScale: {
      type: 'slider',
      min: 30,
      max: 95,
      step: 1,
      value: 72,
      text: 'Ukuran Jam (%)',
    },
    offsetX: {
      type: 'slider',
      min: -35,
      max: 35,
      step: 1,
      value: 0,
      text: 'Posisi Horizontal (%)',
    },
    offsetY: {
      type: 'slider',
      min: -35,
      max: 35,
      step: 1,
      value: 0,
      text: 'Posisi Vertikal (%)',
    },
    motionMode: {
      type: 'dropdown',
      value: 0,
      text: 'Gerakan Jarum Detik',
      items: ['Detak Kuarsa (Tick)', 'Halus (Sweep)'],
    },
    showSecondHand: {
      type: 'checkbox',
      value: true,
      text: 'Tampilkan Jarum Detik',
    },
    showDate: {
      type: 'checkbox',
      value: false,
      text: 'Tampilkan Tanggal Ringkas',
    },
    accentColor: {
      type: 'color',
      value: defaultAccent,
      text: 'Warna Aksen',
    },
    bgDim: {
      type: 'slider',
      min: 0,
      max: 70,
      step: 1,
      value: 0,
      text: 'Peredupan Latar (%)',
    },
    galleryEnabled: {
      type: 'checkbox',
      value: true,
      text: 'Tampilkan Galeri Foto',
    },
    galleryOpacity: {
      type: 'slider',
      min: 0,
      max: 100,
      step: 1,
      value: 50,
      text: 'Opasitas Foto (%)',
    },
    galleryPhoto1: {
      type: 'folderDropdown',
      value: '',
      folder: 'photos',
      filter: '*.jpg|*.jpeg|*.png|*.webp|*.gif',
      text: 'Foto Slideshow 1',
    },
    galleryPhoto2: {
      type: 'folderDropdown',
      value: '',
      folder: 'photos',
      filter: '*.jpg|*.jpeg|*.png|*.webp|*.gif',
      text: 'Foto Slideshow 2',
    },
    galleryPhoto3: {
      type: 'folderDropdown',
      value: '',
      folder: 'photos',
      filter: '*.jpg|*.jpeg|*.png|*.webp|*.gif',
      text: 'Foto Slideshow 3',
    },
    galleryPhoto4: {
      type: 'folderDropdown',
      value: '',
      folder: 'photos',
      filter: '*.jpg|*.jpeg|*.png|*.webp|*.gif',
      text: 'Foto Slideshow 4',
    },
    galleryPhoto5: {
      type: 'folderDropdown',
      value: '',
      folder: 'photos',
      filter: '*.jpg|*.jpeg|*.png|*.webp|*.gif',
      text: 'Foto Slideshow 5',
    },
    sponsorLogo: {
      type: 'folderDropdown',
      value: '',
      folder: 'logos',
      filter: '*.png|*.jpg|*.jpeg|*.webp|*.svg',
      text: 'Logo Sponsor',
    },
  };
}
