export const FASE = {
  praaksi: { nama: 'Praaksi', mulai: '2026-01', akhir: '2026-12', buka: '2026-12' },
  aksi: { nama: 'Aksi', mulai: '2027-01', akhir: '2027-02', buka: '2027-01' },
  pascaaksi: { nama: 'Pascaaksi', mulai: '2027-02', akhir: '2027-12', buka: '2027-07' },
};

export const URUTAN = ['praaksi', 'aksi', 'pascaaksi'];

// Fase ditentukan dari tanggal, jadi tidak perlu diisi di Sheet.
export function faseDari(tanggal) {
  if (tanggal < '2027-01-01') return 'praaksi';
  if (tanggal <= '2027-02-01') return 'aksi';
  return 'pascaaksi';
}

export function hariIni() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());
}

export const KELAS = [
  { nama: 'Kelas 1', pengajar: 'Aye', observer: 'Nuzha', mainan: 'Truk' },
  { nama: 'Kelas 2', pengajar: 'Hira', observer: 'Hanup', mainan: 'Gasing' },
  { nama: 'Kelas 3', pengajar: 'Najlo', observer: 'Vrisma', mainan: 'Ayam' },
  { nama: 'Kelas 4', pengajar: 'Royan', observer: 'Iseh', mainan: 'Kapal' },
  { nama: 'Kelas 5', pengajar: 'Farel', observer: 'Wisnu', mainan: 'Robot' },
  { nama: 'Kelas 6', pengajar: 'Rezi', observer: 'Thira', mainan: 'Kuda' },
];

export const AGENDA = {
  '2026-12-23': ['Rapat titik Pingit'],
  '2027-01-01': ['Tim advance berangkat'],
  '2027-01-02': ['Sowan ke camat, korwil, kades, dan kadus'],
  '2027-01-03': ['Sowan ke rumah pengajar'],
  '2027-01-04': ['Rombongan tiba', 'Pembukaan'],
  '2027-01-05': ['Kurasi buku', 'Antar pengajar'],
  '2027-01-06': ['Hari pertama mengajar', 'Bincang guru 1'],
  '2027-01-12': ['Les 1'],
  '2027-01-13': ['Bincang guru 2'],
  '2027-01-14': ['Les 2'],
  '2027-01-16': ['Kelas informal'],
  '2027-01-19': ['Les 3'],
  '2027-01-20': ['Pelatihan guru'],
  '2027-01-21': ['Les 4', 'Bincang guru 3'],
  '2027-01-23': ['Eksplorasi', 'Lomba Fesrak'],
  '2027-01-26': ['Hari terakhir mengajar', 'Laporan temuan'],
  '2027-01-27': ['FGD orang tua', 'Bagi rapor'],
  '2027-01-28': ['Panggung Fesrak', 'Peresmian rumpel'],
  '2027-01-29': ['Jemput pengajar'],
  '2027-01-30': ['One fine day'],
  '2027-01-31': ['Beres-beres dan sowan'],
  '2027-02-01': ['Penutupan', 'Pulang'],
};
