// Kerangka kucing. Satu badan dengan tulang punggung, leher, empat kaki berlutut, dan ekor.
// Pose hanyalah sekumpulan angka; tiap angka dikejar pegas, jadi perpindahan pose selalu berupa gerakan.
// Menghadap kiri, lantai di y = 0.

export const POSE = {
  tidur: { pinggul: [29, -20, 20], tengah: [2, -25, 23], dada: [-23, -18, 17], leher: [-35, -17, 14], kepala: [-46, -22, 7], depan: [-42, -4], depanJ: [-56, -4], belakang: [8, -4], belakangJ: [20, -4], ekor: [14, 44, 128, 172, 180, 180, 174], tepi: [18, 55, 85, 96, 100, 84, 58], gelora: 2 },
  angkat: { pinggul: [29, -20, 20], tengah: [3, -25, 22], dada: [-20, -24, 18], leher: [-31, -36, 13], kepala: [-38, -51, 0], depan: [-36, -4], depanJ: [-46, -4], belakang: [8, -4], belakangJ: [20, -4], ekor: [14, 44, 128, 172, 180, 176, 164], tepi: [18, 55, 85, 96, 100, 84, 58], gelora: 7 },
  bangkit: { pinggul: [26, -21, 20], tengah: [5, -33, 20], dada: [-16, -39, 16.500], leher: [-23, -52, 12], kepala: [-30, -67, -2], depan: [-26, -4], depanJ: [-34, -4], belakang: [6, -4], belakangJ: [16, -4], ekor: [20, 45, 100, 160, 178, 180, 180], tepi: [18, 50, 85, 96, 100, 84, 58], gelora: 5 },
  duduk: { pinggul: [18, -20, 20], tengah: [9, -39, 18.500], dada: [-4, -51, 15.500], leher: [-8, -64, 12], kepala: [-12, -81, 0], depan: [-9, -4], depanJ: [-19, -4], belakang: [0, -4], belakangJ: [8, -4], ekor: [4, 38, 128, 172, 180, 180, 172], tepi: [15, 50, 82, 95, 100, 82, 55], gelora: 6 },
  berdiri: { pinggul: [33, -41, 14.500], tengah: [3, -42, 15.500], dada: [-26, -43, 15], leher: [-39, -54, 11], kepala: [-51, -67, 0], depan: [-26, -4], depanJ: [-20, -4], belakang: [38, -4], belakangJ: [31, -4], ekor: [-30, -52, -70, -80, -72, -48, -18], gelora: 7 },
  ngulet: { pinggul: [31, -49, 15], tengah: [5, -35, 14.500], dada: [-25, -19, 14], leher: [-39, -20, 11.500], kepala: [-54, -28, -10], depan: [-62, -4], depanJ: [-54, -4], belakang: [35, -4], belakangJ: [28, -4], ekor: [-62, -78, -88, -92, -88, -74, -52], gelora: 4 },
  jongkok: { pinggul: [31, -30, 17], tengah: [3, -30, 17], dada: [-24, -24, 15], leher: [-37, -31, 12], kepala: [-50, -41, 2], depan: [-30, -4], depanJ: [-23, -4], belakang: [26, -4], belakangJ: [18, -4], ekor: [8, 4, 0, 0, -5, -14, -26], gelora: 9 },
  lepas: { pinggul: [34, -36, 14], tengah: [2, -44, 14], dada: [-29, -49, 14], leher: [-43, -57, 11], kepala: [-57, -66, 6], depan: [-62, -40], depanJ: [-54, -34], belakang: [66, -8], belakangJ: [60, -14], ekor: [14, 8, 2, -4, -10, -14, -18], gelora: 3 },
  melayang: { pinggul: [31, -40, 15.500], tengah: [2, -45, 16], dada: [-27, -44, 15], leher: [-40, -53, 11], kepala: [-53, -63, 4], depan: [-50, -26], depanJ: [-42, -22], belakang: [36, -14], belakangJ: [28, -12], ekor: [-20, -26, -30, -30, -26, -20, -10], gelora: 4 },
  turun: { pinggul: [32, -46, 14.500], tengah: [3, -43, 15], dada: [-26, -37, 14.500], leher: [-40, -43, 11], kepala: [-54, -50, 8], depan: [-46, -4], depanJ: [-38, -5], belakang: [48, -24], belakangJ: [42, -20], ekor: [-42, -56, -64, -66, -60, -46, -30], gelora: 3 },
  marah: { pinggul: [25, -46, 15.500], tengah: [0, -60, 16.500], dada: [-23, -45, 15], leher: [-34, -42, 12], kepala: [-47, -41, 4], depan: [-27, -4], depanJ: [-17, -4], belakang: [20, -4], belakangJ: [31, -4], ekor: [-55, -72, -84, -90, -92, -88, -80], gelora: 3 },
};
const BAGIAN = ['pinggul', 'tengah', 'dada', 'leher', 'kepala', 'depan', 'depanJ', 'belakang', 'belakangJ'];
// Kaku pegasnya berbeda: kaki paling sigap, kepala mendahului badan, pinggul menyusul.
const PEGAS = { pinggul: [105, 18], tengah: [115, 18], dada: [135, 19], leher: [150, 19], kepala: [160, 18], depan: [260, 28], depanJ: [230, 27], belakang: [220, 27], belakangJ: [200, 26] };
export const RUAS_EKOR = 7;

export function rangkaBaru(nama = 'tidur') {
  const p = POSE[nama]; const r = { v: {}, ekor: [...p.tepi ?? p.ekor], vEkor: Array(RUAS_EKOR).fill(0) };
  for (const b of BAGIAN) { r[b] = [...p[b]]; r.v[b] = p[b].map(() => 0); }
  return r;
}
export function langkahRangka(r, sasar, sudutEkor, dt) {
  for (const b of BAGIAN) {
    const [K, D] = PEGAS[b];
    for (let i = 0; i < r[b].length; i++) { r.v[b][i] += ((sasar[b][i] - r[b][i]) * K - r.v[b][i] * D) * dt; r[b][i] += r.v[b][i] * dt; }
  }
  for (let i = 0; i < RUAS_EKOR; i++) { const K = 90 - i * 8; r.vEkor[i] += ((sudutEkor[i] - r.ekor[i]) * K - r.vEkor[i] * (13 - i * .5)) * dt; r.ekor[i] += r.vEkor[i] * dt; }
}

// ---------- kulit: garis luar halus di sekeliling deretan titik berjari-jari
const n1 = (v) => v.toFixed(1);
export function kulit(titik, { sampel = 6, bulu = 0, duaSisi = false } = {}) {
  const c = [];
  for (let i = 0; i < titik.length - 1; i++) {
    const p0 = titik[Math.max(0, i - 1)]; const p1 = titik[i]; const p2 = titik[i + 1]; const p3 = titik[Math.min(titik.length - 1, i + 2)];
    for (let s = 0; s < sampel; s++) {
      const t = s / sampel; const t2 = t * t; const t3 = t2 * t;
      c.push([0, 1, 2].map((k) => .5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t3)));
    }
  }
  c.push([...titik[titik.length - 1]]);
  const atas = []; const bawah = [];
  c.forEach((p, i) => {
    const a = c[Math.max(0, i - 1)]; const b = c[Math.min(c.length - 1, i + 1)];
    const dx = b[0] - a[0]; const dy = b[1] - a[1]; const j = Math.hypot(dx, dy) || 1; const nx = -dy / j; const ny = dx / j;
    const rr = Math.max(.5, p[2]); const jabrik = bulu && i % 2 && i < c.length - 3 ? bulu : 0;
    atas.push([p[0] + nx * (rr + jabrik), p[1] + ny * (rr + jabrik)]); const rb = rr + (duaSisi ? jabrik : 0); bawah.push([p[0] - nx * rb, p[1] - ny * rb]);
  });
  const halus = (l) => { let d = ''; for (let i = 1; i < l.length - 1; i++) d += `Q${n1(l[i][0])} ${n1(l[i][1])} ${n1((l[i][0] + l[i + 1][0]) / 2)} ${n1((l[i][1] + l[i + 1][1]) / 2)}`; const e = l[l.length - 1]; return `${d}L${n1(e[0])} ${n1(e[1])}`; };
  const tajam = (l) => l.slice(1).map((p) => `L${n1(p[0])} ${n1(p[1])}`).join('');
  const rA = Math.max(.5, titik[0][2]); const rB = Math.max(.5, titik[titik.length - 1][2]); const balik = [...bawah].reverse();
  const d = `M${n1(atas[0][0])} ${n1(atas[0][1])}${(bulu > .8 ? tajam : halus)(atas)}A${n1(rB)} ${n1(rB)} 0 0 0 ${n1(balik[0][0])} ${n1(balik[0][1])}${(duaSisi && bulu > .8 ? tajam : halus)(balik)}A${n1(rA)} ${n1(rA)} 0 0 0 ${n1(atas[0][0])} ${n1(atas[0][1])}z`;
  return { d, atas, bawah, tengah: c };
}

// Lutut dari panjang tulang (dua ruas). arah: +1 menekuk ke belakang (siku), -1 ke depan (lutut).
function lutut(a, b, l1, l2, arah) {
  const dx = b[0] - a[0]; const dy = b[1] - a[1]; const d0 = Math.hypot(dx, dy) || 1; const d = Math.min(Math.max(d0, Math.abs(l1 - l2) + 2), l1 + l2 - .5);
  const u = (l1 * l1 - l2 * l2 + d * d) / (2 * d); const h = Math.sqrt(Math.max(0, l1 * l1 - u * u));
  return [a[0] + (dx / d0) * u + arah * (dy / d0) * h, a[1] + (dy / d0) * u - arah * (dx / d0) * h];
}
// Digambar searah dengan kulit(), supaya tumpang tindihnya menyatu dan tidak berlubang.
const telapak = ([x, y]) => `M${n1(x + 6)} ${n1(y + 4)}Q${n1(x + 7)} ${n1(y - 5)} ${n1(x - 2)} ${n1(y - 5.500)}Q${n1(x - 9.500)} ${n1(y - 6)} ${n1(x - 11.500)} ${n1(y - 1)}Q${n1(x - 12.500)} ${n1(y + 3.500)} ${n1(x - 7)} ${n1(y + 4)}z`;
const jari = ([x, y]) => `M${n1(x - 8)} ${n1(y + 3)}q-.4-2.600.6-4M${n1(x - 4)} ${n1(y + 3)}q-.4-2.600.6-4`;

function kakiDepan(r, paw, geser) {
  const bahu = [r.dada[0] + 3 + geser, r.dada[1] + 3]; const tangan = [paw[0] + 1, paw[1] - 5]; const siku = lutut(bahu, tangan, 19, 21, 1); siku[1] = Math.min(siku[1], -7.500);
  return { d: kulit([[...bahu, 9.500], [...siku, 7.200], [(siku[0] + tangan[0]) / 2, (siku[1] + tangan[1]) / 2, 5.900], [tangan[0], tangan[1] + 2, 5.200]], { sampel: 5 }).d + telapak(paw), jari: jari(paw) };
}
function kakiBelakang(r, paw, geser) {
  const pangkal = [r.pinggul[0] + 1 + geser, r.pinggul[1] + 3]; const tumit = [paw[0] + 7, paw[1] - 10]; const l = lutut(pangkal, tumit, 18, 19, -1); l[1] = Math.min(l[1], -10);
  const k = kulit([[...pangkal, 13.500], [l[0] + 1, l[1], 10], [...tumit, 5.200], [paw[0] + 2, paw[1] - 1, 4.900]], { sampel: 5 });
  return { d: k.d + telapak(paw), jari: jari(paw), paha: [[l[0] - 8, l[1] - 6], [l[0] - 10, l[1] + 3], [l[0] - 5, l[1] + 9]] };
}

export function gambarRangka(r, o) {
  const { napas = 0, bulu = 0, t = 0, gelora = 5, laju = 1, lantai = true, belok = null } = o;
  const badan = kulit([
    [r.pinggul[0] + 5, r.pinggul[1] + 2, r.pinggul[2] * .8], [...r.pinggul], [r.tengah[0], r.tengah[1] - napas * .7, r.tengah[2] + napas],
    [r.dada[0], r.dada[1] - napas * .3, r.dada[2] + napas * .4], [...r.leher], [r.kepala[0] + 3, r.kepala[1] + 3, 11],
  ], { sampel: 7, bulu: bulu * 6.500 });
  const ek = [[r.pinggul[0] + r.pinggul[2] * .55, r.pinggul[1] + (r.ekor[0] > 0 ? 4 : -5), 6.200]];
  for (let i = 0; i < RUAS_EKOR; i++) {
    const s = ((r.ekor[i] + Math.sin(t * 2.100 * laju - i * .75) * gelora * (.3 + i * .22)) * Math.PI) / 180; const a = ek[i];
    let y = a[1] + Math.sin(s) * 9.600; if (lantai) y = Math.min(y, -4.500);
    ek.push([a[0] + Math.cos(s) * 9.600, y, (i === RUAS_EKOR - 1 ? 3.900 : 5.600 - i * .12) + bulu * (i > 0 ? 5 : 1)]);
  }
  const ekor = kulit(ek, { sampel: 4, bulu: bulu * 4.500, duaSisi: true });
  // loreng: baji dari punggung, meruncing ke perut. Pangkalnya dilebihkan ke luar, sisanya dipotong garis badan.
  const baji = (k, u, lebar, dalam) => {
    const n = k.atas.length - 1; const i = Math.round(u * n); const a = k.atas[i]; const c = k.tengah[i]; const j = Math.hypot(a[0] - c[0], a[1] - c[1]) || 1; const nx = (a[0] - c[0]) / j; const ny = (a[1] - c[1]) / j;
    const T = (s, d) => [a[0] - ny * s - nx * d, a[1] + nx * s - ny * d]; return [T(-lebar, -4), T(-lebar * .9, dalam * .4), T(lebar * .15, dalam), T(lebar * .9, dalam * .35), T(lebar, -4)];
  };
  const LORENG = [[.2, 4.500, 13], [.33, 5, 17], [.46, 5, 16], [.58, 4, 12]].map((l) => baji(badan, ...l));
  const garis = ([a, b, c, d, e]) => `M${n1(a[0])} ${n1(a[1])}Q${n1(b[0])} ${n1(b[1])} ${n1(c[0])} ${n1(c[1])}Q${n1(d[0])} ${n1(d[1])} ${n1(e[0])} ${n1(e[1])}z`;
  const pita = (k) => { const q = (i, s) => (s ? k.atas : k.bawah)[i]; return [13, 17, 21].map((i) => { const [a, b, c, d] = [q(i, 1), q(i + 1.5 | 0, 1), q(i + 1.5 | 0, 0), q(i, 0)]; const m = k.tengah[i + 2] || k.tengah[i]; return `M${n1(a[0])} ${n1(a[1])}L${n1(b[0])} ${n1(b[1])}Q${n1(m[0])} ${n1(m[1])} ${n1(c[0])} ${n1(c[1])}L${n1(d[0])} ${n1(d[1])}Q${n1(k.tengah[i + 1][0])} ${n1(k.tengah[i + 1][1])} ${n1(a[0])} ${n1(a[1])}z`; }).join('') + `M${n1(k.atas[25][0])} ${n1(k.atas[25][1])}${k.atas.slice(26).map((p) => `L${n1(p[0])} ${n1(p[1])}`).join('')}L${n1(k.bawah[k.bawah.length - 1][0])} ${n1(k.bawah[k.bawah.length - 1][1])}${[...k.bawah].slice(25).reverse().map((p) => `L${n1(p[0])} ${n1(p[1])}`).join('')}z`; };
  const cincin = pita(ekor);
  if (belok) return gambarBelok(r, belok, badan.tengah, ekor.tengah, ek, LORENG.map((l) => l.map((p) => p)), garis);
  const kd = kakiDepan(r, r.depan, 0); const kdJ = kakiDepan(r, r.depanJ, 3); const kb = kakiBelakang(r, r.belakang, 0); const kbJ = kakiBelakang(r, r.belakangJ, -3);
  const [p, q, s] = kb.paha;
  return {
    badan: badan.d, ekor: ekor.d, pangkal: ek[0], loreng: LORENG.map(garis).join(''), cincin,
    dekat: kd.d + kb.d, jauh: kdJ.d + kbJ.d, jari: kd.jari + kb.jari, jariJ: kdJ.jari + kbJ.jari,
    paha: `M${n1(p[0])} ${n1(p[1])}Q${n1(q[0])} ${n1(q[1])} ${n1(s[0])} ${n1(s[1])}`,
  };
}

// ---------- berbalik arah
// Selama berbalik, badan diperlakukan sebagai deretan bola di ruang tiga dimensi yang berputar pada poros tegak.
// Bola tidak menipis waktu diputar, jadi badannya tetap berisi, dan kucingnya sempat menghadap ke kita.
// belok(w): sudut di sepanjang tulang punggung, w 0 = pinggul sampai 1 = kepala. 0 menghadap kiri, PI menghadap kanan.
const bola = (x, y, r) => `M${n1(x - r)} ${n1(y)}a${n1(r)} ${n1(r)} 0 1 1 ${n1(2 * r)} 0a${n1(r)} ${n1(r)} 0 1 1 ${n1(-2 * r)} 0z`;
export function proyeksi(belok, x, y, w, z = 0) {
  const a = belok(w); const c = Math.cos(a); const s = Math.sin(a); const maju = -x * s;
  return [x * c + z * s * (c < 0 ? -1 : 1), y + maju * .15, maju];
}
function gambarBelok(r, belok, badan, ekor, ek, loreng, garis) {
  const P = (x, y, w, z) => proyeksi(belok, x, y, w, z); const s = Math.sin(belok(.4)); const c = Math.cos(belok(.4));
  const rapat = (l) => l.flatMap((p, i) => (i < l.length - 1 ? [0, 1, 2].map((k) => p.map((v, d) => v + ((l[i + 1][d] - v) * k) / 3)) : [p])); // bola dirapatkan supaya tepinya halus
  const bulat = (l, w) => l.map((p, i) => { const q = P(p[0], p[1], w(i / (l.length - 1))); return bola(q[0], q[1], Math.max(.8, p[2])); }).join('');
  const kaki = (titik, paw, w, z) => {
    const k = rapat(kulit(titik, { sampel: 5 }).tengah).map((p) => { const q = P(p[0], p[1], w, z); return bola(q[0], q[1], p[2]); }).join('');
    const a = P(paw[0] + 1, paw[1] - .5, w, z); const b = P(paw[0] - 6.500, paw[1] + .3, w, z); return { d: k + bola(a[0], a[1], 4.800) + bola(b[0], b[1], 4.500) + bola((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 4.600), jari: `M${n1(b[0] - 1.500)} ${n1(b[1] + 3.500)}v-3.500M${n1(b[0] + 1.800)} ${n1(b[1] + 3.500)}v-3.500` };
  };
  const depan = (paw, geser, z) => { const bahu = [r.dada[0] + 3 + geser, r.dada[1] + 3]; const t = [paw[0] + 1, paw[1] - 5]; const u = lutut(bahu, t, 19, 21, 1); u[1] = Math.min(u[1], -7.500); return kaki([[...bahu, 9.500], [...u, 7.200], [(u[0] + t[0]) / 2, (u[1] + t[1]) / 2, 5.900], [t[0], t[1] + 2, 5.200]], paw, .72, z); };
  const belakang = (paw, geser, z) => { const p = [r.pinggul[0] + 1 + geser, r.pinggul[1] + 3]; const t = [paw[0] + 7, paw[1] - 10]; const l = lutut(p, t, 18, 19, -1); l[1] = Math.min(l[1], -10); return kaki([[...p, 13], [l[0] + 1, l[1], 10], [...t, 5.200], [paw[0] + 2, paw[1] - 1, 4.900]], paw, .1, z); };
  const kd = depan(r.depan, 0, 8); const kdJ = depan(r.depanJ, 3, -8); const kb = belakang(r.belakang, 0, 10); const kbJ = belakang(r.belakangJ, -3, -10);
  // makin menghadap ke kita, makin ke belakang letak pinggul, kaki belakang, dan ekornya
  const muka = s > .55; const lor = Math.max(0, Math.abs(c) * 1.500 - .5);
  const eq = ekor.map((p) => { const q = P(p[0], p[1], 0); return [q[0], q[1], p[2]]; }); const pk = P(ek[0][0], ek[0][1], 0);
  return {
    belok: true, muka, lor, badan: bulat(rapat(badan), (u) => u), ekor: rapat(eq).map((p) => bola(p[0], p[1], p[2])).join(''), pangkal: pk,
    loreng: loreng.map((l, i) => garis(l.map((p) => P(p[0], p[1], .15 + i * .14)))).join(''), cincin: rapat(eq.slice(-4)).map((p) => bola(p[0], p[1], p[2])).join('') + [13, 17, 21].map((i) => { const a = eq[i]; const b = eq[i + 1]; const j = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const nx = (-(b[1] - a[1]) / j) * a[2]; const ny = ((b[0] - a[0]) / j) * a[2]; return `M${n1(a[0] + nx)} ${n1(a[1] + ny)}L${n1(b[0] + nx)} ${n1(b[1] + ny)}L${n1(b[0] - nx)} ${n1(b[1] - ny)}L${n1(a[0] - nx)} ${n1(a[1] - ny)}z`; }).join(''),
    dekat: muka ? kd.d + kdJ.d : kd.d + kb.d, jauh: muka ? kb.d + kbJ.d : kdJ.d + kbJ.d, jari: muka ? kd.jari + kdJ.jari : kd.jari + kb.jari, jariJ: muka ? kb.jari + kbJ.jari : kdJ.jari + kbJ.jari, paha: 'M0 0',
  };
}
