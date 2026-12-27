import test from 'node:test';
import assert from 'node:assert/strict';
import { barisBaru, keObjek, laguBaru, susun, tanggalBenar } from './sync.mjs';

const kepala = ['tanggal', 'file', 'kelas', 'caption', 'pengunggah', 'tampilkan'];
const berkas = [{ id: 'a1', nama: 'IMG_1.jpg', tanggal: '2027-01-06' }, { id: 'a2', nama: 'IMG_2.jpg', tanggal: '2027-01-06' }];
const foto = keObjek([kepala, ['2027-01-06', 'img_1.JPG', 'Kelas 3', 'Halo', 'Najlo', 'Ya'], ['2027-01-07', 'x.jpg', '', '', '', 'ya'], ['2027-01-06', 'IMG_2.jpg', '', '', '', '']]);
const kosong = { Video: [], Surat: [], Cerita: [] };

test('hanya baris ya yang tampil', () => {
  const { hasil, catatan } = susun({ Foto: foto, ...kosong }, berkas);
  assert.deepEqual(hasil.foto.map((f) => f.id), ['a1']);
  assert.equal(catatan.length, 1);
});
test('foto yang belum ada di Sheet ditambahkan sekali', () => {
  assert.deepEqual(barisBaru(kepala, foto, [...berkas, { id: 'a3', nama: 'baru.jpg', tanggal: '2026-11-14' }]), [['2026-11-14', 'baru.jpg', '', '', '', '']]);
});
test('tanggal salah dan link tidak aman ditolak', () => {
  assert.equal(tanggalBenar('2027-02-30'), false);
  const { hasil } = susun({ Foto: [], Surat: [{ isi: 'hai', fase: 'Pasca Aksi', tampilkan: 'ya', nomor: 2 }], Cerita: [{ tanggal: '6 Jan', tampilkan: 'ya', nomor: 2 }], Video: [{ tanggal: '2027-01-06', link: 'javascript:1', tampilkan: 'ya', nomor: 2 }] }, []);
  assert.deepEqual([hasil.video.length, hasil.cerita.length, hasil.surat[0].fase], [0, 0, 'pascaaksi']);
});
test('lagu baru ditambahkan, dan hanya yang ya yang diputar', () => {
  const k = ['file', 'judul', 'artis', 'tampilkan']; const lagu = [{ id: 'l1', nama: 'Satu.mp3', jenis: 'mp3' }, { id: 'l2', nama: 'dua.m4a', jenis: 'm4a' }];
  const tab = keObjek([k, ['satu.mp3', 'Lagu Satu', 'Kami', 'ya'], ['hilang.mp3', '', '', 'ya']]);
  assert.deepEqual(laguBaru(k, tab, lagu), [['dua.m4a', 'dua', '', '']]);
  const { hasil, catatan } = susun({ Foto: [], ...kosong, Musik: tab }, [], lagu);
  assert.deepEqual(hasil.musik, [{ id: 'l1', judul: 'Lagu Satu', artis: 'Kami', src: '/lagu/l1.mp3' }]); assert.equal(catatan.length, 1);
  assert.deepEqual(susun({ Foto: [], ...kosong }, []).hasil.musik, []);
});
