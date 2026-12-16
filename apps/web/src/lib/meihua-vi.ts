/**
 * Dịch tiếng Việt cho văn luận của engine Mai Hoa (taibu-core).
 *
 * Engine sinh văn từ một tập ĐÓNG các câu mẫu Hán văn (xem decideVerdict /
 * buildTimingHints / describeBodySeason / describeParty trong calculate.js),
 * nên ở đây dịch theo hai tầng: câu cố định khớp nguyên văn trước,
 * rồi mẫu cấu thành có chủ ngữ chèn vào. Không qua glossary Hán-Việt vì
 * văn luận cần thành câu Việt trôi chảy chứ không phải phiên âm từng chữ.
 */

import { vi } from './glossary';

// tên các quái trong văn luận — giữ thuật ngữ chuẩn của giới Mai Hoa VN
const STAGE_VI: Record<string, string> = {
  用卦: 'Dụng Quái',
  体卦: 'Thể Quái',
  体互: 'Thể Hỗ',
  用互: 'Dụng Hỗ',
  变卦: 'Biến Quái',
  互卦: 'Hỗ Quái',
};

// ─── câu cố định (khớp nguyên văn 1-1) ─────────────────────────────────
const FIXED_VI: Record<string, string> = {
  // đoán tổng (decideVerdict.summary)
  '互变俱生体，主事有成。': 'Hỗ và Biến đều sinh Thể — việc ắt thành.',
  '互变俱克体，主事多阻。': 'Hỗ và Biến đều khắc Thể — việc nhiều trở ngại.',
  '克体而无生气，主事多阻。': 'Bị khắc Thể mà không có sinh khí — việc nhiều trở ngại.',
  '先吉后凶，初看有利，后势转阻。': 'Trước cát sau hung — ban đầu thuận lợi, về sau chuyển trở ngại.',
  '先凶后吉，初段多阻，后势转开。': 'Trước hung sau cát — đầu nhiều trở ngại, về sau thế mở ra.',
  '用卦、变卦俱利体卦，主事有成。': 'Dụng Quái và Biến Quái đều có lợi cho Thể — việc ắt thành.',
  '用卦、变卦俱不利体卦，主事多阻。': 'Dụng Quái và Biến Quái đều bất lợi cho Thể — việc nhiều trở ngại.',
  // cứ theo (evidence)
  '互卦、变卦俱生体，愈见其吉。': 'Hỗ Quái và Biến Quái đều sinh Thể — điềm cát càng rõ.',
  '互卦、变卦俱克体，愈见其凶。': 'Hỗ Quái và Biến Quái đều khắc Thể — điềm hung càng nặng.',
  '卦中有克体之卦而无生体之卦，并无生气。': 'Trong quẻ có quái khắc Thể mà không có quái sinh Thể — hoàn toàn không có sinh khí.',
  '用卦吉而变卦凶，先吉后凶。': 'Dụng Quái cát mà Biến Quái hung — trước tốt sau xấu.',
  '用卦凶而变卦吉，先凶后吉。': 'Dụng Quái hung mà Biến Quái cát — trước xấu sau tốt.',
  '用卦、变卦俱利于体。': 'Dụng Quái và Biến Quái đều có lợi cho Thể.',
  '用卦、变卦俱不利于体。': 'Dụng Quái và Biến Quái đều bất lợi cho Thể.',
  // vượng suy thể quái + đảng
  '体卦月令旺，体势盛。': 'Thể Quái đắc lệnh tháng ở thế vượng — thể thế thịnh.',
  '体党多而体势盛。': 'Thể đảng (quái cùng hành với Thể) nhiều — thể thế thịnh.',
  '用党多则体势衰。': 'Dụng đảng nhiều — thể thế suy.',
  // trigger ứng kỳ
  '用卦先见': 'Đầu kỳ: Dụng Quái',
  '体互中见': 'Giữa kỳ: Thể Hỗ',
  '用互中见': 'Giữa kỳ: Dụng Hỗ',
  '变卦后见': 'Cuối kỳ: Biến Quái',
};

const SEASON_WORD: Record<string, string> = { 旺: 'vượng', 相: 'tướng', 休: 'hưu', 囚: 'tù', 死: 'tử' };

/** Dịch các mẫu câu cấu thành có chèn tên quái; trả null nếu không khớp. */
function composeVi(text: string): string | null {
  let m: RegExpMatchArray | null;

  // 5 mẫu quan hệ sinh khắc của từng giai đoạn
  m = text.match(/^(用卦|体互|用互|变卦)克体，主事情反制于我。$/);
  if (m) return `${STAGE_VI[m[1]]} khắc Thể — sự việc ngược chế ngự mình, bất lợi.`;
  m = text.match(/^(用卦|体互|用互|变卦)生体，主事情助我。$/);
  if (m) return `${STAGE_VI[m[1]]} sinh Thể — sự việc trợ lực cho mình.`;
  m = text.match(/^体卦克(用卦|体互|用互|变卦)，主我能制事。$/);
  if (m) return `Thể Quái khắc ${STAGE_VI[m[1]]} — mình khắc chế được việc.`;
  m = text.match(/^体卦生(用卦|体互|用互|变卦)，主我去生事，多有耗泄。$/);
  if (m) return `Thể Quái sinh ${STAGE_VI[m[1]]} — mình phải bỏ sức cho việc, nhiều hao tổn.`;
  m = text.match(/^(用卦|体互|用互|变卦)与体卦比和，主相助相成。$/);
  if (m) return `${STAGE_VI[m[1]]} tỷ hòa với Thể — hai bên tương trợ thành tựu.`;

  // ứng kỳ: 有利/不利 × 先/中/后
  m = text.match(/^(用卦|体互|用互|变卦)对体卦(有利|不利)，主(先应|中程见应|后应|先阻|中程受阻|后段反复)。$/);
  if (m) {
    const good = m[2] === '有利';
    const tail: Record<string, string> = {
      先应: 'điềm ứng ngay từ đầu', 中程见应: 'điềm ứng vào giữa kỳ', 后应: 'điềm ứng về cuối',
      先阻: 'trở ngại ngay từ đầu', 中程受阻: 'giữa kỳ bị chặn', 后段反复: 'cuối kỳ trắc trở lặp lại',
    };
    return `${STAGE_VI[m[1]]} ${good ? 'có lợi' : 'bất lợi'} cho Thể — ${tail[m[3]]}.`;
  }

  // vượng suy: 体卦月令X。(trạng thái đơn); riêng Tử nối đuôi bằng dấu phẩy
  m = text.match(/^体卦月令死，体势衰(.*)。$/);
  if (m) {
    // 体卦月令死，体势衰[，逢克则其凶更甚][，有生体之卦则衰稍解]。
    let note = 'Thể Quái ở lệnh tháng tử — thể thế suy';
    if (m[1].includes('逢克则其凶更甚')) note += '; gặp khắc thì hung càng nặng';
    if (m[1].includes('有生体之卦则衰稍解')) note += '; có quái sinh Thể nên suy giảm bớt';
    return `${note}.`;
  }
  m = text.match(/^体卦月令(旺|相|休|囚)。$/);
  if (m) {
    return `Thể Quái ở lệnh tháng ${SEASON_WORD[m[1]] ?? vi(m[1])}.`;
  }

  return null;
}

/** Dịch văn luận Mai Hoa sang tiếng Việt; còn chữ Hán lạ thì rơi về glossary. */
export function viMeihua(text: string): string {
  if (!text) return text;
  const fixed = FIXED_VI[text] ?? STAGE_VI[text];
  if (fixed) return fixed;
  const composed = composeVi(text);
  if (composed) return composed;
  return vi(text);
}
