# Data Model & Schemas: Atelier Horology

**Feature**: `001-artistic-analog-clock` | **Date**: 2026-12-30

## 1. Core TypeScript Entities (`src/core/types.ts`)

### `MotionMode`
```ts
export type MotionMode = 'tick' | 'sweep';
```

### `HostMode`
```ts
export type HostMode = 'web' | 'lively';
```

### `ClockPalette`
```ts
export interface ClockPalette {
  background: string; // Hex warna latar kanvas SVG
  primary: string;    // Hex warna elemen utama (jarum jam/menit, indeks, angka)
  secondary: string;  // Hex warna elemen sekunder (lintasan menit, cincin konsentris)
  muted: string;      // Hex warna label/sub-indeks redup
}
```

### `DateSlotSpec`
```ts
export interface DateSlotSpec {
  x: number;          // Koordinat X di kanvas 1000x1000
  y: number;          // Koordinat Y di kanvas 1000x1000
  anchor?: 'start' | 'middle' | 'end';
}
```

### `ClockDesignProps`
```ts
export interface ClockDesignProps {
  hoursAngle: number;      // 0..360 (termasuk fraksi menit)
  minutesAngle: number;    // 0..360 (termasuk fraksi detik)
  secondsAngle: number;    // 0..360 (halus atau diskret sesuai MotionMode)
  formattedDate: string;   // Format 'DDD DD' kapital (mis. 'RAB 30')
  showSecondHand: boolean;
  showDate: boolean;
  accentColor: string;     // Warna aksen efektif (override atau default desain)
}
```

### `ClockDesignDefinition`
```ts
export interface ClockDesignDefinition {
  id: string;                              // Kebab-case unik, mis. 'transit-chronometer'
  name: string;                            // Nama tampilan UI & Lively dropdown
  description: string;                     // Deskripsi singkat karakter visual (Bahasa Indonesia)
  author: string;                          // Nama kreator desain
  defaultPalette: ClockPalette;
  defaultAccentColor: string;              // Hex default per desain
  dateSlot: DateSlotSpec;                  // Posisi slot tanggal DDD DD di kanvas 1000x1000
  supportsSweep: boolean;
  defaultScale: number;                    // Skala rekomendasi (default 72)
  component: React.ComponentType<ClockDesignProps>;
}
```

### `ClockSettings` (`src/platform/settingsAdapter.ts`)
```ts
export interface ClockSettings {
  designId: string;        // Default: 'transit-chronometer'
  clockScale: number;      // Rentang 30..95, default: 72
  offsetX: number;         // Rentang -35..35, default: 0
  offsetY: number;         // Rentang -35..35, default: 0
  motionMode: MotionMode;  // 'tick' | 'sweep', default: 'tick'
  showSecondHand: boolean; // Default: true
  showDate: boolean;       // Default: false
  accentColor: string;     // Default mengikuti defaultAccentColor desain aktif ('#14B8A6')
  bgDim: number;           // Rentang 0..70, step 1, default: 0
}
```

## 2. Validation, Clamping & State Rules

- **Clamping Batas Numerik**:
  - `clockScale`: `clamp(val, 30, 95)`
  - `offsetX`, `offsetY`: `clamp(val, -35, 35)`, dan dibatasi dinamis terhadap ruang sisa viewport agar tepi kontainer `clockScale%` tidak keluar viewport (`maxSafeOffsetPct = Math.min(35, Math.max(0, (50 - (clockScale / 2)) ))` relatif terhadap sumbu terpendek atau rasio dimensi viewport).
  - `bgDim`: `clamp(Math.round(val), 0, 70)`
- **Validasi `designId`**:
  - Jika `designId` dari `localStorage` atau bridge tidak ditemukan di `CLOCK_DESIGNS`, sistem melakukan fallback ke desain indeks `0` (`transit-chronometer`).
- **Perilaku `accentColor` saat ganti desain / reset**:
  - Saat pengguna memilih desain baru dan `accentColor` masih berupa nilai default desain sebelumnya (belum di-override manual) atau saat menekan "Reset ke Default", `accentColor` disinkronkan ke `design.defaultAccentColor`.
  - Di mode Lively, perubahan `accentColor` dari Lively color picker selalu langsung diterapkan sebagai warna aksen aktif.
- **Isolasi `localStorage`**:
  - Kunci penyimpanan mode Web: `atelier-horology:settings:v1`.
  - Mode Web: membaca saat inisialisasi (dengan fallback aman jika JSON korup) dan menulis setiap kali ada perubahan.
  - Mode Lively: tidak membaca dan tidak menulis ke `localStorage`.

## 3. Lively Wallpaper Manifest Schemas (`dist-lively/`)

### `LivelyInfo.json`
```json
{
  "AppVersion": "1.0.0",
  "Title": "Atelier Horology",
  "Thumbnail": "thumbnail.jpg",
  "Preview": "preview.gif",
  "Desc": "Jam analog artistik vektor presisi dengan desain modular yang dapat disesuaikan ukuran dan posisinya.",
  "Author": "Abid Zhorif",
  "License": "MIT",
  "Contact": "",
  "Type": 1,
  "FileName": "index.html",
  "Arguments": "",
  "IsAbsolutePath": false
}
```

### `LivelyProperties.json` (Sinkron Otomatis dengan `registry.ts`)
> Pemetaan indeks `motionMode`: `0` -> `'tick'` (default), `1` -> `'sweep'`.
> Pemetaan indeks `designIndex`: indeks `0..N` sesuai urutan array `CLOCK_DESIGNS` di `src/designs/registry.ts`.

```json
{
  "designIndex": {
    "type": "dropdown",
    "value": 0,
    "text": "Desain Jam",
    "items": [
      "Transit Chronometer",
      "Nocturne Astrolabe",
      "Typographic Horizon"
    ]
  },
  "clockScale": {
    "type": "slider",
    "min": 30,
    "max": 95,
    "step": 1,
    "value": 72,
    "text": "Ukuran Jam (%)"
  },
  "offsetX": {
    "type": "slider",
    "min": -35,
    "max": 35,
    "step": 1,
    "value": 0,
    "text": "Posisi Horizontal (%)"
  },
  "offsetY": {
    "type": "slider",
    "min": -35,
    "max": 35,
    "step": 1,
    "value": 0,
    "text": "Posisi Vertikal (%)"
  },
  "motionMode": {
    "type": "dropdown",
    "value": 0,
    "text": "Gerakan Jarum Detik",
    "items": [
      "Detak Kuarsa (Tick)",
      "Halus (Sweep)"
    ]
  },
  "showSecondHand": {
    "type": "checkbox",
    "value": true,
    "text": "Tampilkan Jarum Detik"
  },
  "showDate": {
    "type": "checkbox",
    "value": false,
    "text": "Tampilkan Tanggal Ringkas"
  },
  "accentColor": {
    "type": "color",
    "value": "#14B8A6",
    "text": "Warna Aksen"
  },
  "bgDim": {
    "type": "slider",
    "min": 0,
    "max": 70,
    "step": 1,
    "value": 0,
    "text": "Peredupan Latar (%)"
  }
}
```
