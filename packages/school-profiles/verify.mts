/**
 * Verify: 2 cách an sao × tứ hóa thống nhất (can Canh = GYWYT).
 * Chạy: node verify.mts
 */
import { astro } from 'iztro';
import {
  ANSAO_PROFILES, NAM_PHAI_VN, TUHOA_BRANCHES, toIztroConfig, SIHUA_TABLE, STEM_HAN,
  analyzeLuongPhai, chainToText, summarizeLuongPhai, MUTAGEN_ZH,
  XIANG_672, keysFor, groupHits, ROLE_ORDER, TAM_PHUONG, WO_GONG_VARIANTS, congTong,
  TIAN_LUO_DI_VONG, danhGiaDatSo, starXing,
  missingMeanings, sihuaOfStem, sihuaOfStar, SIHUA_MEANINGS, MUTAGEN_ORDER,
  analyzeKhamThien, HA_DO_AXES, LUC_NOI, LUC_NGOAI, LUC_DUONG, LUC_AM, LUC_THE, LUC_DUNG, LUC_THAN, LUC_SU,
} from './src/index.ts';

const BIRTH = { type: 'solar' as const, dateStr: '1990-05-15', timeIndex: 8, gender: 'male' as const };
let fail = 0;

function mutagensOf(chart: any) {
  const out: Record<string, string> = {};
  for (const p of chart.palaces)
    for (const s of [...p.majorStars, ...p.minorStars])
      if (s.mutagen) out[s.mutagen] = s.name;
  return out;
}

console.log('=== 2 cách an sao (lá số 1990-05-15 Canh Ngọ, giờ Thân) ===\n');
const charts: Record<string, any> = {};
for (const p of Object.values(ANSAO_PROFILES)) {
  charts[p.id] = astro.withOptions({ ...BIRTH, language: 'vi-VN', config: toIztroConfig(p.options) as any });
  const m = mutagensOf(charts[p.id]);
  console.log(`${p.id.padEnd(13)} | Lộc=${m['Lộc']} Quyền=${m['Quyền']} Khoa=${m['Khoa']} Kỵ=${m['Kỵ']}`);
  // can Canh phải đúng GYWYT: Dương lộc / Vũ quyền / Âm khoa / Đồng kỵ
  const ok = m['Lộc'] === 'Thái Dương' && m['Quyền'] === 'Vũ Khúc' && m['Khoa'] === 'Thái Âm' && m['Kỵ'] === 'Thiên Đồng';
  if (!ok) { console.log(`  ^ FAIL: tứ hóa Canh không đúng GYWYT`); fail++; }
}

// Trung Châu: algorithm khác -> ít nhất 1 điểm khác biệt trong lá số (an sao/độ sáng/phụ tinh)
const diffZhongzhou = JSON.stringify(charts['nam-phai-vn'].palaces) !== JSON.stringify(charts['trung-chau'].palaces);
console.log(`\nzhongzhou khác default (an sao) -> ${diffZhongzhou ? 'PASS' : 'WARN (trùng — zhongzhou có thể chỉ khác ở vài lá số)'}`);

// Bảng tứ hóa thống nhất đầy đủ 10 can
const stems = Object.keys(SIHUA_TABLE);
console.log(`SIHUA_TABLE: ${stems.length} can -> ${stems.length === 10 ? 'PASS' : 'FAIL'}`);
if (stems.length !== 10) fail++;
for (const k of stems) {
  const row = SIHUA_TABLE[k as keyof typeof SIHUA_TABLE];
  if (row.length !== 4 || row.some(s => !s)) { console.log(`  FAIL row ${k}: ${row}`); fail++; }
}

// Tứ hóa: 2 nhánh luận tách biệt
console.log(`\nTứ hóa branches: ${Object.keys(TUHOA_BRANCHES).join(' + ')}`);
if (Object.keys(TUHOA_BRANCHES).length !== 2) { console.log('FAIL: phải đúng 2 nhánh'); fail++; }

// ─── Lương phái engine ─────────────────────────────────────────────────
console.log('\n=== Lương phái phi tinh ===');
// chart zh-CN (canonical) + config mutagens của profile nam-phai-vn
const zhChart = astro.withOptions({ ...BIRTH, language: 'zh-CN', config: toIztroConfig(NAM_PHAI_VN.options) as any });
const lp = analyzeLuongPhai(zhChart as any);
console.log(summarizeLuongPhai(lp));

// invariant: 52 phi hóa (12 cung ×4 + sinh niên ×4); chuỗi = 26 − số chặng đầu tự hóa
if (lp.flights.length !== 52) { console.log(`FAIL: flights=${lp.flights.length} (kỳ vọng 52)`); fail++; }
const selfFirst = lp.flights.filter(f => f.isSelf && (f.mutagen === 'lu' || f.mutagen === 'ji')).length;
if (lp.chains.length !== 26 - selfFirst) { console.log(`FAIL: chains=${lp.chains.length} (kỳ vọng ${26 - selfFirst} = 26 − ${selfFirst} chặng đầu tự hóa)`); fail++; }
if (lp.chains.some(c => c.legs[0].isSelf)) { console.log('FAIL: chuỗi khởi đầu tự hóa (自化不可轉忌)'); fail++; }
if (lp.chains.some(c => c.legs.length < 2)) { console.log('FAIL: có chuỗi <2 chặng'); fail++; }
if (lp.chains.some(c => c.readings.length < 1)) { console.log('FAIL: tượng nghĩa trống'); fail++; }

// số tượng nghĩa theo công thức giáo trình: 11 cung lộc-chuỗi = 2 (trừ khi 逢B自化祿 hoặc kết thúc tự hóa kỵ)
for (const c of lp.chains) {
  const isGoc = c.source.kind === 'sheng-nian' || (c.source.kind === 'palace' && c.source.palace.name === '命宫');
  const ketTH = c.flags.includes('dich-tu-hoa-ky');
  const extraSelf = c.flags.filter(f => f === 'co-tu-hoa-tai-diem-chuyen').length;
  const expect = ketTH ? 2 + extraSelf : (c.type === 'ky-chuyen-ky' || isGoc ? 3 : 2) + extraSelf;
  if (c.readings.length !== expect) {
    console.log(`FAIL: ${chainToText(c)} → ${c.readings.length} tượng (kỳ vọng ${expect})`);
    fail++;
  }
}

// đối chứng iztro: mọi phi hóa cung của mình phải khớp mutagedPlaces() của iztro
let mismatch = 0;
const MUT_IDX: Record<string, number> = { lu: 0, quan: 1, ke: 2, ji: 3 };
for (const p of lp.palaces) {
  const fp = (zhChart as any).palace(p.index);   // FunctionalPalace (có context)
  const iz = fp?.mutagedPlaces?.() ?? [];
  const ours = lp.flights.filter(f => f.source.kind === 'palace' && f.source.palace.index === p.index);
  for (const f of ours) {
    const izTo = iz[MUT_IDX[f.mutagen]];
    if ((f.to?.index ?? -1) !== (izTo?.index ?? -1)) {
      console.log(`  MISMATCH ${p.name}${STEM_HAN[p.stem]} ${MUTAGEN_ZH[f.mutagen]}${f.star}: ta=${f.to?.name} iztro=${izTo?.name}`);
      mismatch++;
    }
  }
}
console.log(`đối chứng mutagedPlaces iztro: ${mismatch === 0 ? 'PASS (48/48 khớp)' : `FAIL ${mismatch}`}`);
if (mismatch) fail++;

// Canh chuỗi kiểm chứng: cung can 庚 phải phát 祿=太阳 忌=天同
const gengPalace = lp.palaces.find(p => p.stem === 'gengHeavenly');
if (gengPalace) {
  const gf = lp.flights.filter(f => f.source.kind === 'palace' && f.source.palace.index === gengPalace.index);
  const lu = gf.find(f => f.mutagen === 'lu')!, ji = gf.find(f => f.mutagen === 'ji')!;
  const ok = lu.star === '太阳' && ji.star === '天同';
  console.log(`can Canh (${gengPalace.name}${STEM_HAN.gengHeavenly}): 祿${lu.star}→${lu.to?.name} 忌${ji.star}→${ji.to?.name} -> ${ok ? 'PASS' : 'FAIL'}`);
  if (!ok) fail++;
}

// in mẫu 3 chuỗi để soi tay
console.log('\nChuỗi mẫu:');
for (const c of [lp.chains.find(c => c.source.kind === 'sheng-nian' && c.type === 'loc-chuyen-ky')!, lp.chains.find(c => c.source.kind === 'sheng-nian' && c.type === 'ky-chuyen-ky')!, lp.chains[0]]) {
  console.log(' ', chainToText(c));
  console.log(`   tượng nghĩa (${c.readings.length}): ${c.readings.join(' | ')}`);
}

// ─── Phase A/B invariants ───────────────────────────────────────────────
console.log('\n=== Phase A/B: khái niệm phái + index 672 ===');

// index 672: đủ số và id duy nhất
const ids = new Set(XIANG_672.map(x => x.id));
console.log(`XIANG_672: ${XIANG_672.length} key, unique ${ids.size} -> ${XIANG_672.length === 672 && ids.size === 672 ? 'PASS' : 'FAIL'}`);
if (XIANG_672.length !== 672 || ids.size !== 672) fail++;

// keysFor trên lá số mẫu
const hits = keysFor(lp); const gh = groupHits(hits);
console.log(`keysFor: ${hits.length} hits (sheng=${gh['sheng-nian'].length} menh=${gh.menh.length} pair=${gh.pair.length} tu-hoa=${gh['tu-hoa'].length})`);
if (gh['sheng-nian'].length !== 4) { console.log('  FAIL: sinh niên phải đúng 4 key'); fail++; }
if (gh['tu-hoa'].length !== lp.tuHoa.length) { console.log('  FAIL: tu-hoa hits ≠ số tự hóa'); fail++; }

// tam phương: phân hoạch đủ 12 vai trò
const allRoles = Object.values(TAM_PHUONG).flat();
const tpOk = allRoles.length === 12 && new Set(allRoles).size === 12 && ROLE_ORDER.every(r => allRoles.includes(r));
console.log(`tam phương phân hoạch 12 cung -> ${tpOk ? 'PASS' : 'FAIL'}`);
if (!tpOk) fail++;

// ngã cung mặc định = Mệnh+Điền tam (6 cung); variant luc-noi khác
const wg = lp.palaces.filter(p => p.woGong).map(p => p.name).sort();
const wgOk = JSON.stringify(wg) === JSON.stringify([...WO_GONG_VARIANTS['tam-phuong']].sort());
const lpLN = analyzeLuongPhai(zhChart as any, { woGong: 'luc-noi' });
const wg2 = lpLN.palaces.filter(p => p.woGong).map(p => p.name).sort();
const wg2Ok = JSON.stringify(wg2) === JSON.stringify([...WO_GONG_VARIANTS['luc-noi']].sort());
console.log(`ngã cung: tam-phuong=${wgOk ? 'PASS' : 'FAIL'} | luc-noi=${wg2Ok ? 'PASS' : 'FAIL'}`);
if (!wgOk || !wg2Ok) fail++;

// 共宗位 +5: Phu Thê(role 2) → Nô Bộc 仆役
const ctOk = ROLE_ORDER[congTong(lp.palaceByRole['夫妻'].role)] === '仆役';
console.log(`cộng tông: Phu Thê→${lp.palaceByRole ? '交友 仆役' : '?'} -> ${ctOk ? 'PASS' : 'FAIL'}`);
if (!ctOk) fail++;

// thiên la địa võng: cờ trên cung chi 辰/戌
let dvOk = true;
for (const p of lp.palaces) {
  const eb = (zhChart.palaces as any[]).find((x: any) => x.index === p.index).earthlyBranch;
  if ((p.thienLaDiaVong ?? null) !== (TIAN_LUO_DI_VONG[eb] ?? null)) dvOk = false;
}
console.log(`thiên la địa võng (辰/戌) -> ${dvOk ? 'PASS' : 'FAIL'}`);
if (!dvOk) fail++;

// sinh–tử trục: đúng 2 trục (Phụ–Tật sinh, Huynh–Nô tử)
const st = lp.kyAxes.filter(x => x.sinhTu);
const stOk = st.length === 2 && st.some(x => x.sinhTu === 'sinh') && st.some(x => x.sinhTu === 'tu');
console.log(`nhất khí sinh tử quyết (2 trục) -> ${stOk ? 'PASS' : 'FAIL'}`);
if (!stOk) fail++;

// truy đồng sao: lu/quan/ke bắt buộc cùng starKey
const truyOk = lp.truy.every(g => g.mutagen === 'ji' || new Set(g.flights.map(f => f.starKey)).size === 1);
console.log(`truy lộc/quyền/khoa đồng sao -> ${truyOk ? 'PASS' : 'FAIL'}`);
if (!truyOk) fail++;

// truy tại chốt chuỗi: lộc-chuỗi = cát hóa đồng sao kỵ chuyển (追祿/權/科); kỵ-chuỗi = kỵ bất kỳ sao
let ctOk2 = true;
for (const c of lp.chains) {
  const last = c.legs[c.legs.length - 1];
  if (c.type === 'loc-chuyen-ky' && c.truy.some(f => f.starKey !== last.starKey || f.mutagen === 'ji')) ctOk2 = false;
  if (c.type === 'ky-chuyen-ky' && c.truy.some(f => f.mutagen !== 'ji')) ctOk2 = false;
}
console.log(`truy tại đích chuỗi (quy tắc thầy) -> ${ctOk2 ? 'PASS' : 'FAIL'}`);
if (!ctOk2) fail++;

// 追X必轉忌: continueVia = kỵ của cung đích cuối (null khi chuỗi kết bằng tự hóa kỵ)
let cvOk = true;
for (const c of lp.chains) {
  const last = c.legs[c.legs.length - 1];
  if (last.isSelf) { if (c.continueVia !== null) cvOk = false; }
  else if (c.continueVia === null || c.continueVia.mutagen !== 'ji'
    || c.continueVia.source.kind !== 'palace' || c.continueVia.source.palace.index !== last.to?.index) cvOk = false;
}
console.log(`continueVia = kỵ cung đích cuối (追X必轉忌) -> ${cvOk ? 'PASS' : 'FAIL'}`);
if (!cvOk) fail++;

// đắc sở: kỵ vào Điền tam đắc (topic tài), vào Giao tam thất — và đảo khi nhan-tinh
const jDien = lp.flights.find(f => f.mutagen === 'ji' && f.to?.tamPhuong === 'dien');
const jGiao = lp.flights.find(f => f.mutagen === 'ji' && f.to?.tamPhuong === 'giao');
let dsOk = true;
if (jDien && (danhGiaDatSo(jDien, 'tai') !== 'dac' || danhGiaDatSo(jDien, 'nhan-tinh') !== 'that')) dsOk = false;
if (jGiao && (danhGiaDatSo(jGiao, 'tai') !== 'that' || danhGiaDatSo(jGiao, 'nhan-tinh') !== 'dac')) dsOk = false;
console.log(`đắc sở theo topic -> ${dsOk ? 'PASS' : 'FAIL'}${jDien ? '' : ' (skip: không có kỵ vào Điền tam)'}${jGiao ? '' : ' (skip: không có kỵ vào Giao tam)'}`);
if (!dsOk) fail++;

// sao nghĩa: đủ 18
const sxOk = starXing('紫微')?.starVi === 'Tử Vi' && Object.keys((await import('./src/star-xing.ts')).STAR_XING).length === 18;
console.log(`STAR_XING 18 sao -> ${sxOk ? 'PASS' : 'FAIL'}`);
if (!sxOk) fail++;


// ─── invariant: sihua-meanings coverage 100% ───
{
  const miss = missingMeanings();
  const covOk = miss.length === 0;
  for (const m of miss) console.log('THIẾU nghĩa:', m.stem, m.hoa, m.starKey);
  let total = 0;
  for (const stem of Object.keys(SIHUA_TABLE) as StemKey[]) total += sihuaOfStem(stem).filter((e) => e.meaning).length;
  console.log(`sihua-meanings coverage ${total}/40 cặp (sao×hóa) -> ${covOk ? 'PASS' : 'FAIL'}`);
  if (!covOk) fail++;

  const tl = sihuaOfStar('tanlangMaj');
  const revOk = tl.length === 3
    && tl.some((e) => e.stem === 'wuHeavenly' && e.hoa === 'lu')
    && tl.some((e) => e.stem === 'jiHeavenly' && e.hoa === 'quan')
    && tl.some((e) => e.stem === 'guiHeavenly' && e.hoa === 'ji');
  console.log(`sihuaOfStar(Tham Lang) = Mậu Lộc / Kỷ Quyền / Quý Kỵ -> ${revOk ? 'PASS' : 'FAIL'}`);
  if (!revOk) fail++;

  const orphans: string[] = [];
  for (const [sk, hm] of Object.entries(SIHUA_MEANINGS)) {
    for (const h of Object.keys(hm)) {
      const exists = (Object.keys(SIHUA_TABLE) as StemKey[]).some((stm) =>
        SIHUA_TABLE[stm][MUTAGEN_ORDER.indexOf(h as never)] === sk);
      if (!exists) orphans.push(`${sk}.${h}`);
    }
  }
  const orpOk = orphans.length === 0;
  console.log(`không có nghĩa mồ côi${orpOk ? '' : ': ' + orphans.join(', ')} -> ${orpOk ? 'PASS' : 'FAIL'}`);
  if (!orpOk) fail++;
}

// ─── invariant: 672 text coverage ───
{
  const filled = XIANG_672.filter((x) => x.text && x.text.length > 10).length;
  const pct = Math.round((filled / XIANG_672.length) * 100);
  const covOk = filled === XIANG_672.length;
  console.log(`XIANG_672 text coverage: ${filled}/672 (${pct}%) -> ${covOk ? 'PASS' : 'FAIL'}`);
  if (!covOk) fail++;
}


// ─── invariant: Khâm Thiên engine ───
{
  const kt = analyzeKhamThien(zhChart as any);

  // lai nhân: năm Canh -> chi Thìn; cung tại Thìn phải mang can Canh
  const ln = kt.laiNhan;
  const lnOk = ln.branch === '辰' && ln.palace.branch === '辰' && ln.palace.stem === 'gengHeavenly';
  console.log(`khâm thiên lai nhân: can Canh @ ${ln.palace.nameVi} chi ${ln.branch} -> ${lnOk ? 'PASS' : 'FAIL'}`);
  if (!lnOk) fail++;

  // sinh thái không gian: 4 cung unique, the/dung đối nhau (cách 6 role)
  const st = ln.sinhThai;
  const roles = new Set(st.palaces.map((p) => p.role));
  const stOk = st.palaces.length === 4 && roles.size === 4 && (st.the.role + 6) % 12 === st.dung.role;
  console.log(`hà đồ sinh thái không gian: ${st.palaces.map((p) => p.nameVi).join('/')} -> ${stOk ? 'PASS' : 'FAIL'}`);
  if (!stOk) fail++;

  // hà đồ trục phân hoạch: 5 trục, b-a=5, phủ đủ role 0..9
  const axOk = HA_DO_AXES.length === 5
    && HA_DO_AXES.every((x) => x.b - x.a === 5)
    && new Set(HA_DO_AXES.flatMap((x) => [x.a, x.b])).size === 10;
  console.log(`hà đồ 5 trục phân hoạch -> ${axOk ? 'PASS' : 'FAIL'}`);
  if (!axOk) fail++;

  // lục nội/ngoại + các phân tổ: đủ 12 role, không chồng
  const grpPairs: [Set<number>, Set<number>, string][] = [
    [LUC_NOI, LUC_NGOAI, 'nội/ngoại'], [LUC_DUONG, LUC_AM, 'dương/âm'],
    [LUC_THE, LUC_DUNG, 'thể/dụng'], [LUC_THAN, LUC_SU, 'thân/sự'],
  ];
  let grpOk = true;
  for (const [x, y, label] of grpPairs) {
    const inter = [...x].filter((r) => y.has(r));
    if (x.size !== 6 || y.size !== 6 || inter.length > 0) { grpOk = false; console.log(`  FAIL phân tổ ${label}`); }
  }
  console.log(`lục nội/ngoại + 3 phân tổ đối ngẫu (6+6, rời nhau) -> ${grpOk ? 'PASS' : 'FAIL'}`);
  if (!grpOk) fail++;

  // thể tứ hóa: đúng 4 hóa, sao Canh = Dương/Vũ/Âm/Đồng, đều có cung lạc + tượng 672
  const tt = kt.theTuHoa;
  const names = Object.fromEntries(tt.map((t) => [t.mutagen, t.starVi]));
  const ttOk = tt.length === 4
    && names.lu === 'Thái Dương' && names.quan === 'Vũ Khúc' && names.ke === 'Thái Âm' && names.ji === 'Thiên Đồng'
    && tt.every((t) => t.landing && t.xiangText && t.xiangText.length > 10);
  console.log(`sinh niên tứ hóa thể: 4/4 có lạc cung + tượng giải -> ${ttOk ? 'PASS' : 'FAIL'}`);
  if (!ttOk) fail++;

  // phi cung: 12 cung × 4 hóa; tượng pair attach cho phi không tự
  const pcOk = kt.phiByPalace.length === 12 && kt.phiByPalace.every((x) => x.flights.length === 4);
  const withText = kt.phiByPalace.flatMap((x) => x.flights).filter((f) => !f.isSelf && f.to && f.xiangText).length;
  const totalNonSelf = kt.phiByPalace.flatMap((x) => x.flights).filter((f) => !f.isSelf && f.to).length;
  const pcTextOk = pcOk && withText === totalNonSelf;
  console.log(`phi cung 12×4 + tượng pair ${withText}/${totalNonSelf} -> ${pcTextOk ? 'PASS' : 'FAIL'}`);
  if (!pcTextOk) fail++;

  // tự hóa inventory: số tự hóa đúng = lp.tuHoa
  const tuCount = kt.tuHoaList.filter((t) => t.kind === 'tu-hoa').length;
  const tuOk = tuCount === lp.tuHoa.length;
  console.log(`tự hóa inventory ${tuCount}/${lp.tuHoa.length} khớp lương phái -> ${tuOk ? 'PASS' : 'FAIL'}`);
  if (!tuOk) fail++;

  // song tượng: mọi hit phải đúng cung có ≥2 loại hóa lạc vào
  let stgOk = true;
  for (const h of kt.songTuong) {
    const types = new Set(kt.luong.flights.filter((f) => f.to?.index === h.palace.index).map((f) => f.mutagen));
    if (types.size < 2) stgOk = false;
  }
  console.log(`song tượng ${kt.songTuong.length} hit, cấu trúc hợp lệ -> ${stgOk ? 'PASS' : 'FAIL'}`);
  if (!stgOk) fail++;

  // kỵ: sinh niên kỵ Thiên Đồng lạc Tử Tức (golden) + mọi kỵ phân tích có xungPalace
  const snJi = tt.find((t) => t.mutagen === 'ji');
  const jiOk = snJi?.landing?.nameVi === 'Tử Tức' && kt.kyPhanTich.every((k) => k.xungPalace);
  console.log(`hóa kỵ: sinh niên kỵ lạc ${snJi?.landing?.nameVi} (golden Tử Tức) -> ${jiOk ? 'PASS' : 'FAIL'}`);
  if (!jiOk) fail++;
}
console.log(fail === 0 ? '\nALL PASS' : `\n${fail} FAIL`);
process.exit(fail === 0 ? 0 : 1);
