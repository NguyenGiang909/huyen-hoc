/**
 * Tầng dịch tiếng Việt tự nhiên cho văn phân tích engine Lục Hào.
 *
 * Kiến trúc 3 lớp:
 *  1. FIXED — dịch nguyên câu cho các mẫu hay gặp nhất (fluency tối đa)
 *  2. RULES — regex theo mẫu, trích biến (hào, lục thân, chi, hành) rồi
 *     ráp câu Việt tự nhiên
 *  3. Fragment — tách câu theo dấu câu, dịch từng mảnh bằng FRAG exact/rules;
 *     mảnh nào không khớp thì rơi xuống glossary vi() (Hán-Việt) — nền an toàn
 *     tuyệt đối, không bao giờ còn chữ Hán thô.
 *
 * Trích dẫn sách cổ điển (quẻ từ, hào từ, tượng truyện) KHÔNG qua module
 * này mà đọc theo âm Hán-Việt — đúng chuẩn truyền thống Việt.
 */
import { vi } from './glossary';

// ─── bảng biến ──────────────────────────────────────────────────────────
const LQ: Record<string, string> = {
  妻财: 'Thê Tài', 官鬼: 'Quan Quỷ', 父母: 'Phụ Mẫu', 兄弟: 'Huynh Đệ', 子孙: 'Tử Tôn',
};
const BR: Record<string, string> = {
  子: 'Tý', 丑: 'Sửu', 寅: 'Dần', 卯: 'Mão', 辰: 'Thìn', 巳: 'Tỵ',
  午: 'Ngọ', 未: 'Mùi', 申: 'Thân', 酉: 'Dậu', 戌: 'Tuất', 亥: 'Hợi',
};
const EL: Record<string, string> = { 金: 'Kim', 木: 'Mộc', 水: 'Thủy', 火: 'Hỏa', 土: 'Thổ' };
const YAO_POS: Record<string, string> = {
  初九: 'sơ cửu', 九二: 'cửu nhị', 九三: 'cửu tam', 九四: 'cửu tứ', 九五: 'cửu ngũ', 上九: 'thượng cửu',
  初六: 'sơ lục', 六二: 'lục nhị', 六三: 'lục tam', 六四: 'lục tứ', 六五: 'lục ngũ', 上六: 'thượng lục',
};
const SEASON: Record<string, string> = { 春: 'xuân', 夏: 'hạ', 秋: 'thu', 冬: 'đông' };
const YAO_NUM: Record<string, number> = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 初: 1, 上: 6 };

const lq = (s: string) => LQ[s] ?? s;
const yao = (s: string) => (YAO_POS[s] ? `hào ${YAO_POS[s]}` : `hào ${YAO_NUM[s[0]] ?? s}`);
const branches = (s: string) => s.split('').map((c) => BR[c] ?? c).join(' ');

// sách trích dẫn → tên Hán-Việt
const BOOKS: Record<string, string> = {
  '《增删卜易·两现章》': '《Tăng San Bốc Dịch · chương Lưỡng Hiện》',
  '《增删卜易·月将章》': '《Tăng San Bốc Dịch · chương Nguyệt Tướng》',
  '《增删卜易·飞伏神章》': '《Tăng San Bốc Dịch · chương Phi Phục Thần》',
  '《增删卜易·月破章》': '《Tăng San Bốc Dịch · chương Nguyệt Phá》',
  '《增删卜易》': '《Tăng San Bốc Dịch》',
  '《卜筮正宗·伏神正传》': '《Bốc Thệ Chính Tông · Phục Thần Chính Truyện》',
  '《卜筮正宗》': '《Bốc Thệ Chính Tông》',
  黄金策: 'Hoàng Kim Sách',
};

// danh ngôn sách dẫn — dịch nghĩa, đây là chỗ người đọc cần hiểu nhất
const QUOTES: Record<string, string> = {
  '太旺者逢墓逢冲': 'quá vượng thì ứng khi gặp mộ, gặp xung',
  '得其验者，应乎旬空月破': 'ứng nghiệm thường vào chỗ tuần không, nguyệt phá',
  '舍其闲爻而用持世': 'bỏ hào nhàn mà lấy hào trì thế',
  '衰绝者，遇生遇旺': 'hào suy tuyệt thì gặp sinh, gặp vượng mà ứng',
  '伏待出露': 'phục thần đợi lộ ra',
  '舍其无权而用月日': 'bỏ hào vô quyền mà lấy hào lâm nguyệt nhật',
  '旬空最爱填冲': 'tuần không thích nhất là điền thực, xung thực',
  '遇六合亦宜相击': 'gặp hợp cũng nên xung mở',
  '舍其不破而用月破': 'bỏ hào không phá mà lấy hào nguyệt phá',
  '若逢合住，必待冲开': 'đã bị hợp giữ thì phải đợi xung mở',
  '冲其飞而露其伏': 'xung phi thần để lộ phục thần',
  '舍其休囚，用其旺相': 'bỏ hào hưu tù mà lấy hào vượng tướng',
  '自化绝或绝于日者，必待期生': 'tự hóa tuyệt hay tuyệt ở nhật thì phải đợi kỳ sinh',
  '入三墓俱喜冲开': 'nhập mộ đều thích xung mở',
  '静而逢值逢冲': 'hào tĩnh thì ứng khi gặp trị, gặp xung',
  '在旬内者毕竟为空': 'còn trong tuần thì rốt cuộc là không',
  '舍其不空，而用旬空': 'bỏ hào không tuần không mà lấy hào tuần không',
  '则以日月为用神': 'thì lấy nhật nguyệt làm dụng thần',
  '冲待合': 'bị xung thì đợi hợp',
  '出月则不破…实破之日则不破，合之日则不破': 'xuất nguyệt thì không phá; ngày thực phá, ngày hợp thì không phá',
  '不动不成局': 'không động thì không thành cục',
  '舍其被伤，用其不伤': 'bỏ hào bị thương mà lấy hào không thương',
  '大象吉而受克，须待克神受克': 'đại tượng cát mà bị khắc — phải đợi khắc thần bị khắc trừ',
  '舍其旬空，用其不空': 'bỏ hào tuần không mà lấy hào không không',
  '大象凶而受克，须防克者逢生': 'đại tượng hung mà bị khắc — phải phòng khắc thần được sinh',
  '入爻墓俱喜冲开': 'nhập mộ đều thích xung mở',
};

// ─── lớp 1: FIXED nguyên câu ────────────────────────────────────────────
const FIXED: Record<string, string> = {
  临日建: 'Lâm nhật kiến',
  临月建: 'Lâm nguyệt kiến',
  伏神待出: 'Phục thần đợi xuất hiện',
  伏神有用: 'Phục thần hữu dụng',
  '伏神休囚无气，终不得出': 'Phục thần hưu tù vô khí — rốt cuộc không thể xuất hiện',
  '伏神有用，虽曰不现亦如现矣': 'Phục thần hữu dụng — tuy không hiện cũng coi như đã hiện',
  '旬内仍空，出空之日有用': 'trong tuần vẫn không — ngày xuất không thì hữu dụng',
};

// ─── lớp 2: RULES regex nguyên câu ──────────────────────────────────────
type Rule = [RegExp, (...a: string[]) => string];
const LQP = '(妻财|官鬼|父母|兄弟|子孙)';
const YP = '(初九|九二|九三|九四|九五|上九|初六|六二|六三|六四|六五|上六)';
const BRP = '([子丑寅卯辰巳午未申酉戌亥])';
const ELP = '([金木水火土])';

const RULES: Rule[] = [
  // chọn dụng thần cơ bản — mẫu hay gặp nhất trong corpus
  [new RegExp(`^以${YP}爻${LQP}为用神，优先参考其旺衰、动静与空亡。$`),
    (_m, y, q) => `Lấy ${lq(q)} ${yao(y)} làm Dụng Thần — ưu tiên xét vượng suy, động tĩnh và tuần không.`],

  // lưỡng hiện — chọn một trong hai hào cùng lục thân
  [new RegExp(`^${LQP}两现，以${YP}爻为主用神：${YP}爻持世，${YP}爻不持世`),
    (_m, q, y1, y2, y3) => `${lq(q)} hiện hai nơi — lấy ${yao(y1)} làm dụng thần chính vì ${yao(y2)} trì thế còn ${yao(y3)} không trì thế`],
  [new RegExp(`^${LQP}两现，以${YP}爻为主用神：${YP}爻临月建，${YP}爻不临月日`),
    (_m, q, y1, y2, y3) => `${lq(q)} hiện hai nơi — lấy ${yao(y1)} làm dụng thần chính vì ${yao(y2)} lâm nguyệt kiến còn ${yao(y3)} không lâm nguyệt nhật`],
  [new RegExp(`^${LQP}两现，以${YP}爻为主用神`),
    (_m, q, y1) => `${lq(q)} hiện hai nơi — lấy ${yao(y1)} làm dụng thần chính`],

  // ứng kỳ — tuần không
  [new RegExp(`^用神${LQP}旬内仍空，出空之日方应`),
    (_m, q) => `Dụng thần ${lq(q)} còn không trong tuần — ngày xuất không mới ứng`],
  [new RegExp(`^用神${LQP}真空，到底为空，须待冲空填实`),
    (_m, q) => `Dụng thần ${lq(q)} chân không — rốt cuộc là không, phải đợi ngày xung không, điền thực`],
  [new RegExp(`^用神${LQP}真空，到底为空`),
    (_m, q) => `Dụng thần ${lq(q)} chân không — rốt cuộc là không`],

  // ứng kỳ — nguyệt phá / nhật phá
  [new RegExp(`^用神${LQP}月破，月内无功，须出月、逢合或实破之日方可论吉凶`),
    (_m, q) => `Dụng thần ${lq(q)} nguyệt phá — trong tháng vô công; phải xuất nguyệt hoặc đến ngày phùng hợp, thực phá mới có thể luận cát hung`],
  [new RegExp(`^用神${LQP}日破，休囚无力，须得生扶方能有用`),
    (_m, q) => `Dụng thần ${lq(q)} nhật phá — hưu tù vô lực, phải được sinh phù mới hữu dụng`],
  [new RegExp(`^同类${LQP}${BRP}${ELP}月破，应期多在实破、逢合之日`),
    (_m, q, b, e) => `${lq(q)} đồng loại (${BR[b]} ${EL[e]}) nguyệt phá — ứng kỳ thường vào ngày thực phá, phùng hợp`],

  // ứng kỳ — hợp giữ đợi xung
  [new RegExp(`^用神${LQP}月合（${BRP}${BRP}合），合住待冲，逢${BRP}或${BRP}冲开之日应`),
    (_m, q, b1, b2, c1, c2) => `Dụng thần ${lq(q)} được nguyệt hợp (${BR[b1]}–${BR[b2]} hợp) — bị hợp giữ phải đợi xung; ứng vào ngày ${BR[c1]} hoặc ${BR[c2]} xung mở`],
  [new RegExp(`^用神${LQP}月合（${BRP}${BRP}合），合住待冲，逢${BRP}冲开之日应`),
    (_m, q, b1, b2, c1) => `Dụng thần ${lq(q)} được nguyệt hợp (${BR[b1]}–${BR[b2]} hợp) — bị hợp giữ phải đợi xung; ứng vào ngày ${BR[c1]} xung mở`],
  [new RegExp(`^用神${LQP}日合（${BRP}${BRP}合），合住待冲，逢${BRP}冲开之日应`),
    (_m, q, b1, b2, c1) => `Dụng thần ${lq(q)} được nhật hợp (${BR[b1]}–${BR[b2]} hợp) — bị hợp giữ phải đợi xung; ứng vào ngày ${BR[c1]} xung mở`],
  [new RegExp(`^用神${LQP}暗动，冲而待合，逢${BRP}合之日应`),
    (_m, q, b) => `Dụng thần ${lq(q)} ám động — bị xung phải đợi hợp; ứng vào ngày ${BR[b]} hợp`],

  // ứng kỳ — mộ / quá vượng / an tĩnh
  [new RegExp(`^用神${LQP}入日墓，墓在${BRP}，逢${BRP}冲开之日方应`),
    (_m, q, b1, b2) => `Dụng thần ${lq(q)} nhập nhật mộ — mộ ở ${BR[b1]}, đến ngày ${BR[b2]} xung mở mới ứng`],
  [new RegExp(`^用神${LQP}得月日帮扶而太旺，应期多在逢${BRP}入墓、逢${BRP}冲之日`),
    (_m, q, b1, b2) => `Dụng thần ${lq(q)} được nguyệt nhật bang phù nên quá vượng — ứng kỳ thường vào ngày gặp ${BR[b1]} nhập mộ hoặc ngày gặp ${BR[b2]} xung`],
  [new RegExp(`^用神${LQP}安静，应期多在逢值、逢冲之日`),
    (_m, q) => `Dụng thần ${lq(q)} an tĩnh — ứng kỳ thường vào ngày phùng trị, phùng xung`],
  [new RegExp(`^用神${LQP}多现而取舍条件皆同，需并看而非强取`),
    (_m, q) => `Dụng thần ${lq(q)} hiện nhiều nơi mà điều kiện chọn lựa đều ngang nhau — phải xem đồng thời chứ không cưỡng lấy một hào`],

  // ứng kỳ — suy tuyệt gặp sinh vượng (mẫu phức tạp nhất)
  [new RegExp(`^用神${LQP}休囚无气，又日绝，待遇${ELP}（([子丑寅卯辰巳午未申酉戌亥]+)）之月日相生，或至([春夏秋冬])令([子丑寅卯辰巳午未申酉戌亥]+)月${ELP}旺之时`),
    (_m, q, e1, bs, ss, cs, e2) =>
      `Dụng thần ${lq(q)} hưu tù vô khí, lại tuyệt ở nhật — phải đợi tháng ngày ${EL[e1]} (${branches(bs)}) tương sinh, hoặc đến mùa ${SEASON[ss]} khi ${EL[e2]} vượng trong tháng ${branches(cs)}`],
  [new RegExp(`^用神${LQP}休囚无气，待遇${ELP}（([子丑寅卯辰巳午未申酉戌亥]+)）之月日相生，或至([春夏秋冬])令([子丑寅卯辰巳午未申酉戌亥]+)月${ELP}旺之时`),
    (_m, q, e1, bs, ss, cs, e2) =>
      `Dụng thần ${lq(q)} hưu tù vô khí — phải đợi tháng ngày ${EL[e1]} (${branches(bs)}) tương sinh, hoặc đến mùa ${SEASON[ss]} khi ${EL[e2]} vượng trong tháng ${branches(cs)}`],
  [new RegExp(`^用神${LQP}有气而受${ELP}克，逢${BRP}${BRP}之日克去克神则吉`),
    (_m, q, e, b1, b2) => `Dụng thần ${lq(q)} hữu khí nhưng bị ${EL[e]} khắc — đến ngày ${BR[b1]} ${BR[b2]} khắc trừ được khắc thần thì cát`],

  // dụng thần không lên quẻ
  [new RegExp(`^用神${LQP}不上卦$`), (_m, q) => `Dụng thần ${lq(q)} không lên quẻ`],
  [new RegExp(`^本卦与变爻皆无${LQP}，以日辰${BRP}为用神`),
    (_m, q, b) => `Bản quẻ và biến hào đều không có ${lq(q)} — lấy nhật thần ${BR[b]} làm dụng thần`],

  // động hào sinh/khắc — fragment hay đứng trong ngoặc
  [/^动爻生扶（(.+)）$/, (_m, x) => `hào động sinh phù (${viInline(x)})`],
  [/^动爻克制（(.+)）$/, (_m, x) => `hào động khắc chế (${viInline(x)})`],
  // tam hợp cục bất thành — warnings
  [new RegExp(`^见([子丑寅卯辰巳午未申酉戌亥]{3})合${ELP}局([一二三])支（(.+)）而只([一二三])支发动，不成局`),
    (_m, bs, e, _n, detail, m2) =>
      `Thấy tam chi ${branches(bs)} hợp ${EL[e]} cục nhưng chỉ ${{ 一: 'một', 二: 'hai', 三: 'ba' }[m2]} chi phát động (${viInline(detail)}) — không thành cục`],
  [new RegExp(`^见([子丑寅卯辰巳午未申酉戌亥]{3})合${ELP}局`),
    (_m, bs, e) => `Thấy tam chi ${branches(bs)} hợp ${EL[e]} cục`],
];

// ─── lớp 3: fragment — dịch từng mảnh ───────────────────────────────────
// token inline: hào + can chi, vd 二爻申金 / 九三申金
function viInline(t: string): string {
  let out = t;
  out = out.replace(/(初九|九二|九三|九四|九五|上九|初六|六二|六三|六四|六五|上六)爻?/g, (_m, y) => yao(y));
  out = out.replace(/([一二三四五六])爻/g, (_m, n) => `hào ${YAO_NUM[n as string]}`);
  out = out.replace(/([甲乙丙丁戊己庚辛壬癸])([子丑寅卯辰巳午未申酉戌亥])([金木水火土])?/g,
    (_m, g, z, e) => `${vi(g)} ${BR[z] ?? z}${e ? ' ' + EL[e] : ''}`);
  // chi + hành trần không kèm can (申金 → Thân Kim)
  out = out.replace(/([子丑寅卯辰巳午未申酉戌亥])([金木水火土])/g, (_m, z, e) => `${BR[z] ?? z} ${EL[e]}`);
  return out;
}

// mảnh rời hay lặp trong danh sách lý do (…)
const FRAG: Record<string, string> = {
  月令旺: 'lệnh tháng: vượng', 月令相: 'lệnh tháng: tướng', 月令休: 'lệnh tháng: hưu',
  月令囚: 'lệnh tháng: tù', 月令死: 'lệnh tháng: tử',
  日生: 'nhật sinh', 日扶: 'nhật phù', 日合: 'nhật hợp', 日克: 'nhật khắc',
  月生: 'nguyệt sinh', 月扶: 'nguyệt phù', 月合: 'nguyệt hợp', 月破: 'nguyệt phá',
  飞来生伏: 'Phi lai sinh Phục', 飞来克伏: 'Phi lai khắc Phục',
  伏去生飞: 'Phục sinh Phi', 伏去克飞: 'Phục khắc Phi',
  泄气: 'tiết khí',
  墓于月建: 'nhập mộ ở nguyệt kiến', 墓于日辰: 'nhập mộ ở nhật thần', 墓于飞爻: 'nhập mộ ở phi hào',
  临月建: 'lâm nguyệt kiến', 临日建: 'lâm nhật kiến',
  旬空: 'tuần không', 日破: 'nhật phá', 日绝: 'nhật tuyệt', 无气: 'vô khí', 日墓: 'nhật mộ',
  持世: 'trì thế', 临月日: 'lâm nguyệt nhật', 旺衰: 'vượng suy', 动静: 'động tĩnh', 伤损: 'thương tổn',
  皆同: 'đều ngang nhau', 并看: 'xem cả hai', 另看应期: 'xem ứng kỳ riêng',
  休囚无气: 'hưu tù vô khí', 有气: 'hữu khí',
  伏神有用: 'Phục thần hữu dụng', 伏神待出: 'Phục thần đợi xuất hiện',
  虽曰不现亦如现矣: 'tuy không hiện cũng coi như đã hiện',
  伏神休囚无气: 'Phục thần hưu tù vô khí', 终不得出: 'rốt cuộc không thể xuất hiện',
  伏而被制: 'Phục bị chế', 到底为空: 'rốt cuộc là không',
};

const FRAG_RULES: Rule[] = [
  [/^飞神受冲克（(.+)）$/, (_m, x) => `Phi thần bị xung khắc (${viInline(x)})`],
  [/^飞神虽有若无（(.+)）$/, (_m, x) => `Phi thần tuy có như không (${viFragList(x)})`],
  [/^旬空（伏神有气，出空之日则出）$/, () => 'tuần không (Phục thần hữu khí — ngày xuất không thì hiện)'],
  [/^真空（伏而被制，到底为空）$/, () => 'chân không (Phục bị chế — rốt cuộc là không)'],
  [/^真空（(.+)）$/, (_m, x) => `chân không (${viFragList(x)})`],
  [/^伏去生飞（泄气）$/, () => 'Phục sinh Phi (tiết khí)'],
];

function viFragList(t: string): string {
  return t.split(/[、，,]/).map((seg) => viFrag(seg.trim())).join(', ');
}

function viFrag(seg: string): string {
  if (!seg) return '';
  if (FRAG[seg]) return FRAG[seg];
  for (const [re, fn] of FRAG_RULES) {
    const m = seg.match(re);
    if (m) return fn(seg, ...m.slice(1));
  }
  if (LQ[seg]) return lq(seg);
  if (/^[子丑寅卯辰巳午未申酉戌亥]+$/.test(seg)) return branches(seg);
  return vi(seg);
}

// trích dẫn sách + danh ngôn trong ngoặc kép
function viCitations(t: string): string {
  let out = t;
  for (const [k, v] of Object.entries(BOOKS)) out = out.split(k).join(v);
  out = out.replace(/「([^」]+)」/g, (_m, q) => `"${QUOTES[q] ?? vi(q)}"`);
  out = out.replace(/总注/g, 'tổng chú');
  return out;
}

// ─── xuất chính ─────────────────────────────────────────────────────────
export function viLiuyao(text: string | undefined | null): string {
  if (!text) return '';
  // trích dẫn sách + danh ngôn dịch trước — nếu để sau, transliteration
  // sẽ phá mất nguyên văn trước khi kịp nhận diện
  const pre = viCitations(text);
  if (FIXED[pre]) return FIXED[pre];
  if (pre !== text) return viLiuyao(pre);
  if (FIXED[text]) return FIXED[text];
  for (const [re, fn] of RULES) {
    const m = text.match(re);
    if (m) {
      // phần đuôi sau mẫu (trích dẫn sách…) xử lý nốt rồi ghép lại
      const head = fn(text, ...m.slice(1));
      const tail = vi(text.slice(m[0].length));
      return polish(tail ? `${head} ${tail}` : head);
    }
  }
  // fragment composition: tách theo dấu câu lớn, dịch từng mảnh
  if (/[一-鿿]/.test(text)) {
    const parts = text.split(/([，。；：、（）()…])/);
    const out = parts.map((p) => {
      if (!p || /^[，。；：、（）()\s]*$/.test(p)) return p;
      return viFrag(p);
    }).join('');
    return polish(out);
  }
  return polish(vi(text));
}

// dọn vết ráp nối: trắng trước dấu câu, thiếu trắng sau dấu hai chấm trích dẫn
function polish(t: string): string {
  return vi(t)
    .replace(/\s+([,.;:!?…)\]”"'])/g, '$1')
    .replace(/([(\[“"])\s+/g, '$1')
    .replace(/tổng chú\s*"/g, 'tổng chú: "')
    .replace(/([,;])(?=\S)/g, '$1 ')
    .replace(/,《/g, ', 《')
    .replace(/:(?=\S)/g, ': ')
    .replace(/\.(?=[\p{L}«“"(])/gu, '. ')
    .replace(/(^|[.!?…]\s+)(\p{Ll})/gu, (_m, pre, ch) => pre + ch.toUpperCase())
    .replace(/\s+/g, ' ')
    .trim();
}
