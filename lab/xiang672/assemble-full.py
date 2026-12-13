# -*- coding: utf-8 -*-
"""Merge out-XX.json → luong-672-text.ts keyed đúng XIANG_672 ids."""
import json, glob, io, sys, os
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

HUA = {'禄':'lu','权':'quan','科':'ke','忌':'ji'}
PAL_CONV = {'交友':'仆役','事业':'官禄'}  # sách dùng đại danh → canonical ROLE_ORDER
def conv_pal(p):
    return PAL_CONV.get(p, p) if p else p

ROLE_ORDER = ['命宫','兄弟','夫妻','子女','财帛','疾厄','迁移','仆役','官禄','田宅','福德','父母']

# load tất cả output subagent
texts = {}
for f in sorted(glob.glob('batches-full/out-*.json')):
    arr = json.load(open(f, encoding='utf-8'))
    for item in arr:
        texts[item['key']] = item['text']
print('loaded keys:', len(texts))

def lookup(kind, frm, hua, to):
    key = f"{kind}|{frm or ''}|{hua}|{to}"
    return texts.get(key)

out = {}   # xiang id → vietnamese text
missing = []
MUTS = ['禄','权','科','忌']

# 1. sheng + tu — direct
for h in MUTS:
    for t in ROLE_ORDER:
        tb = conv_pal(t)  # t đã canonical; cần reverse: book dùng 交友/事业
        # key trong book dùng 交友/事业 — convert ngược
        book_t = {'仆役':'交友','官禄':'事业'}.get(t, t)
        k = f"sheng||{h}|{book_t}"
        xid = f"sheng:{HUA[h]}@{t}"
        if k in texts: out[xid] = texts[k]
        else: missing.append(xid)
        kt = f"tu|{book_t}|{h}|{book_t}"
        xidt = f"tu:{t}:{HUA[h]}"
        if kt in texts: out[xidt] = texts[kt]
        else: missing.append(xidt)

# 2. pair — 66 cặp × 4 hóa × 2 hướng
for i in range(12):
    for j in range(i+1, 12):
        a, b = ROLE_ORDER[i], ROLE_ORDER[j]
        ba = {'仆役':'交友','官禄':'事业'}.get(a, a)
        bb = {'仆役':'交友','官禄':'事业'}.get(b, b)
        for h in MUTS:
            # a→b
            k1 = f"pair|{ba}|{h}|{bb}"
            x1 = f"pair:{a}|{b}:{HUA[h]}:a→b"
            if k1 in texts: out[x1] = texts[k1]
            else: missing.append(x1)
            # b→a
            k2 = f"pair|{bb}|{h}|{ba}"
            x2 = f"pair:{a}|{b}:{HUA[h]}:b→a"
            if k2 in texts: out[x2] = texts[k2]
            else: missing.append(x2)

# 3. menh — copy từ pair 命宫→t (a→b vì 命宫 index 0)
for h in MUTS:
    for t in ROLE_ORDER:
        xid = f"menh:{HUA[h]}@{t}"
        if t == '命宫':
            # mệnh hóa vào mệnh = tự hóa mệnh
            src = out.get(f"tu:命宫:{HUA[h]}")
        elif t == '仆役' or t == '官禄' or ROLE_ORDER.index(t) > 0:
            src = out.get(f"pair:命宫|{t}:{HUA[h]}:a→b")
        else:
            src = None
        if src: out[xid] = src
        else: missing.append(xid)

print('assembled:', len(out), 'missing:', len(missing))
if missing[:5]: print('missing sample:', missing[:5])

# gen TS file
lines = ['/**',
' * XIANG_672_TEXT — nội dung tượng nghĩa 672 (diễn giải tiếng Việt cô đọng).',
' * Soạn từ tham khảo 《十二宮六七二象》梁若瑜 (bản giản thể phổ biến trên mạng),',
' * nén còn ý chính 2-4 điểm/tượng — KHÔNG nguyên văn sách.',
' * Key = id của XIANG_672 trong luong-672.ts.',
' */',
'',
'export const XIANG_672_TEXT: Record<string, string> = {']
for k in sorted(out.keys()):
    v = out[k].replace(chr(92), chr(92)*2).replace(chr(39), chr(92)+chr(39)).replace(chr(10), ' ')
    lines.append(f"  '{k}': '{v}',")
lines.append('};')
lines.append('')
os.makedirs('../../packages/school-profiles/src', exist_ok=True)
open('../../packages/school-profiles/src/luong-672-text.ts', 'w', encoding='utf-8', newline='\n').write('\n'.join(lines))
print('written luong-672-text.ts,', sum(len(v) for v in out.values()), 'chars total')
