# -*- coding: utf-8 -*-
# Smoke test: kinliuren (đại lục nhâm) + kinqimen vendored (kỳ môn độn giáp)
# Chạy trực tiếp từ source clone (wheel PyPI thiếu module) + sxtwl lấy can chi/tiết khí.
import sys, datetime
sys.path.insert(0, r"D:\huyen-hoc\references\kinliuren\src")

import sxtwl
from kinqimen import kinqimen          # bản vendored đã vá import
from kinliuren import kinliuren

GAN = "甲乙丙丁戊己庚辛壬癸"
ZHI = "子丑寅卯辰巳午未申酉戌亥"
JIEQI = ["冬至","小寒","大寒","立春","雨水","驚蟄","春分","清明","穀雨","立夏",
         "小滿","芒種","夏至","小暑","大暑","立秋","處暑","白露","秋分","寒露",
         "霜降","立冬","小雪","大雪"]
CN_NUM = "一二三四五六七八九十"

def ganzhi_of(day):
    return GAN[day.getDayGZ().tg] + ZHI[day.getDayGZ().dz]

Y, M, D, H = 2026, 11, 22, 15
day = sxtwl.fromSolar(Y, M, D)
d_gz = ganzhi_of(day)
hour_zhi = ((H + 1) // 2) % 12
h_gz = GAN[((day.getDayGZ().tg % 5) * 2 + hour_zhi) % 10] + ZHI[hour_zhi]
lunar_m = day.getLunarMonth()

# tiết khí đang nắm: đi ngược đến ngày giao khí gần nhất
jieqi_name = None
for i in range(0, 16):
    d2 = datetime.date(Y, M, D) - datetime.timedelta(days=i)
    dd = sxtwl.fromSolar(d2.year, d2.month, d2.day)
    if dd.hasJieQi():
        jieqi_name = JIEQI[dd.getJieQi()]
        break
print(f"=== {Y}-{M:02d}-{D:02d} {H}h | ngày {d_gz} giờ {h_gz} | âm {day.getLunarYear()}-{lunar_m}-{day.getLunarDay()} | khí {jieqi_name} ===")

# --- Kỳ môn thời gia (sửa bổ=1, trí nhuận=2) ---
for opt, label in [(1, "sửa bổ"), (2, "trí nhuận")]:
    try:
        r = kinqimen.Qimen(Y, M, D, H, 0).pan(opt)
        print(f"\n--- kinqimen pan({opt}) {label} ---")
        print(r if isinstance(r, str) else r)
    except Exception as e:
        print(f"pan({opt}) lỗi: {e}")

# --- Đại lục nhâm ---
try:
    r = kinliuren.Liuren(jieqi_name, CN_NUM[lunar_m - 1] if lunar_m <= 10 else "十一", d_gz, h_gz).result(0)
    print("\n--- kinliuren Liuren.result(0) ---")
    print(r)
except Exception as e:
    print(f"Liuren lỗi: {e}")
print("\nOK")
