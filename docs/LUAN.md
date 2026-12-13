# Tầng LUẬN GIẢI — cái engine không giải quyết

Tất cả engine (iztro, taibu, kin*, x-iztro…) chỉ trả về **lá số/dữ kiện có cấu trúc** — sao ở cung nào, hóa gì, vận hạn nào. Chúng **không** trả lời "lá số này nói gì". Luận giải là tầng riêng, gồm 4 lớp:

```
L1 an sao (deterministic, xong)  -> iztro/taibu/kin*
L2 dữ kiện luận (rules match)    -> cách cục, thần sát, tứ hóa phi cung, chuỗi hóa
L3 tri thức theo phái            -> sách phương pháp, methodology, văn cổ
L4 sinh luận                     -> rule-based text | LLM + knowledge pack
```

## Tài nguyên luận đã có trong workspace

| Nguồn | Cho tầng | Nội dung |
|---|---|---|
| `ziwei-doushu` | L2 + L4 | `patterns.ts` **1100+ rule cách cục**; dataset v4.0: **675k lá số × 13 chiều văn luận** (CC BY 4.0 — kho văn luận lớn nhất open-source) |
| `TuViMCP` | L2 + L4 | **51 cách cục Trung Châu phái** kèm mô tả, cổ ca, bình chú, ưu/khuyết — **tiếng Việt**, output JSON sạch cho LLM |
| `qintian-sihua` | L3 + L4 | **13 methodology topics Khâm thiên** (lập thái cực, lạc cung giải tượng, hóa kỵ lục nội/ngoại…) — skill luận hoàn chỉnh cho LLM |
| `PurpleStarAstrology` | L3 | Lý thuyết **Lương phái** (lộc/kỵ chuyển, truy hóa) — nguồn duy nhất open |
| `Numerologist_skills` | L3 + L4 | Rules + workflow chống hallucination cho kỳ môn/tử vi/bát tự |
| `tu-vi-dau-so-research` | L3 + L4 | Methodology luận VN có đối chiếu: INGEST→CORE→TOPIC→TIMING→RECTIFY→CRITIQUE; quy ước chứng cứ thuận/phản chứng/mức tin cậy |
| `taibu` | L4 | "15 解读方法" rule-driven + canonical JSON cho LLM đọc |
| `x-iztro` | L2 + L4 | 64 pattern rules + knowledge packs + output "LLM-ready" |
| iztro AI models | L4 | `iztro-ziwei-v3` hosted (paid) — tham khảo chuẩn output |

## Gap theo phái

- **Nam phái VN**: nguyên liệu đủ nhất — patterns ziwei-doushu + 51 cách cục TuViMCP + dataset văn luận + sách VN. Thiếu: rule engine match lá số→cách cục ở chuẩn VN + text luận VN hóa.
- **Khâm thiên**: L3 đủ (13 topics). Thiếu L2: tầng phi cung tứ hóa + tự hóa + lai nhân cung lên lá số (iztro có API phi cung làm nền).
- **Lương phái**: ~~thiếu cả L2 lẫn engine~~ → **L2 đã xong bản mệnh** `src/luong-phai.ts` (52 phi hóa, 26 chuỗi lộc/kỵ chuyển + truy tại chốt chuỗi theo đúng định nghĩa thầy, giao 3 dạng, kỵ đếm 執/病/敗/空 theo nguồn, lộc tùy kỵ tẩu đắc/thất, giải kỵ, ngã cung 2 variant, đắc sở theo topic, thiên la địa võng, sinh–tử trục — verify khớp iztro 48/48 + 11 invariant). **L3 khung đã có**: `luong-672.ts` index 672 tượng (48 sinh niên + 48 mệnh + 528 cặp + 48 tự hóa) — key hiện diện tra được qua `keysFor()`, còn **slot text trống** (sách 《十二宮六七二象》bản quyền — cần soạn riêng hoặc nguồn được phép). `star-xing.ts`: 18 sao nghĩa tự soạn. **Còn thiếu**: text luận 672 tượng (L3/L4) + Phase C động bàn (đại hạn/lưu niên 相應 thời điểm — iztro `horoscope()` đã có `palaceNames` làm nền).
- **Lục nhâm**: kinliuren có khóa thể + Tất pháp cú quyết (text); taibu có 判据 per-item. Thiếu: văn luận đầy đủ theo khóa thể (L3 từ 《六壬大全》《畢法賦》).
- **Kỳ môn**: taibu có cách cục + nhãn; thiếu tầng đoán sự (八門克應, 十干克應 text) — L3 từ 《煙波釣叟歌》《奇門遁甲秘笈大全》.

## Định hướng (khớp chuẩn mọi repo hiện đại)

```
lá số (iztro + school-profiles)
   -> trích dữ kiện: cách cục khớp, tứ hóa + phi cung + tự hóa, thần sát, vận hạn
   -> knowledge pack theo phái (cách cục text / 13 topics / chuỗi hóa Lương)
   -> LLM luận với evidence citations  (hoặc rule-text nếu không dùng LLM)
```

Đây chính xác là pattern của TuViMCP / qintian-sihua / taibu / iztro AI / tu-vi-dau-so-research. Output có cấu trúc + citation là thứ LLM cần — và là thứ mình đang dựng ở `school-profiles`.
