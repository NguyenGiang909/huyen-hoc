import { useMemo, useRef, useState } from 'react';
import { toBlob } from 'html-to-image';
import { ANSAO_PROFILES, BRANCH_VI, KY_SITUATION_VI, MUTAGEN_VI } from '@school/index.ts';
import type { KhamThienAnalysis, MutagenKind } from '@school/index.ts';
import { BirthForm, CalPicker } from './BirthForm';
import { computeKhamThienFull } from '../lib/ziwei';
import { vi } from '../lib/glossary';
import { TuhoaChart } from './TuhoaChart';
import { useChartTitle } from '../lib/chart-title';
import type { SharedBirthProps } from './ZiweiTab';

const MUT_CLASS: Record<MutagenKind, string> = { lu: 'hua-lu', quan: 'hua-quan', ke: 'hua-ke', ji: 'hua-ji' };

function MutTag({ m }: { m: MutagenKind }) {
  return <span className={`mut-tag ${MUT_CLASS[m]}`}>{MUTAGEN_VI[m]}</span>;
}

/** Panel phân tích Khâm Thiên tứ hóa — thể/dụng, lai nhân, tự hóa, song tượng, hóa kỵ. */
export function KhamThienTab({ birth, setBirth, profileId, setProfileId, cal, setCal, zzSihua, setZzSihua }: SharedBirthProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const [savingImg, setSavingImg] = useState(false);
  const [chartTitle, setChartTitle] = useChartTitle();

  const saveChartImage = async () => {
    const node = chartRef.current;
    if (!node || savingImg) return;
    setSavingImg(true);
    try {
      const isLight = document.documentElement.dataset.theme === 'light';
      const blob = await toBlob(node, { backgroundColor: isLight ? '#f4f0e4' : '#171a26', pixelRatio: 2 });
      if (!blob) throw new Error('blob null');
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.download = `kham-thien-tu-hoa-${birth.dateStr || 'la-so'}.png`;
      a.href = url;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch (e) {
      console.error('Xuất ảnh lỗi', e);
    } finally {
      setSavingImg(false);
    }
  };

  const profile = ANSAO_PROFILES[profileId];
  const result = useMemo(() => {
    if (!birth.dateStr) return null;
    try {
      return computeKhamThienFull(birth, profile, cal, zzSihua);
    } catch (e) {
      console.error(e);
      return null;
    }
  }, [birth, profile, cal, zzSihua]);
  const kt: KhamThienAnalysis | null = result?.kt ?? null;
  const viChart = result?.viChart ?? null;

  const ln = kt?.laiNhan;

  return (
    <div className="tab-khamthien">
      <div className="controls-row">
        <BirthForm value={birth} onChange={setBirth}>
          <CalPicker value={cal} onChange={setCal} />
          <label>
            Hệ phái an sao
            <select value={profileId} onChange={(e) => setProfileId(e.target.value)}>
              {Object.values(ANSAO_PROFILES).map((p) => (
                <option key={p.id} value={p.id}>{p.label}</option>
              ))}
            </select>
          </label>
        </BirthForm>
        <label className="ling-method">
          Tứ hóa
          <select value={zzSihua ? 'zz' : 'pt'} onChange={(e) => setZzSihua(e.target.value === 'zz')}>
            <option value="pt">phổ thông (Toàn Thư)</option>
            <option value="zz">Trung Châu</option>
          </select>
        </label>
        <label className="chart-title-inp">
          Tiêu đề lá số
          <input
            type="text"
            value={chartTitle}
            placeholder="LÁ SỐ TỬ VI"
            onChange={(e) => setChartTitle(e.target.value)}
          />
        </label>
      </div>

      {!kt || !ln ? (
        <div className="dim">Nhập ngày sinh hợp lệ để phân tích.</div>
      ) : (
      <>

      <div className="kt-intro dim">
        Khâm Thiên tứ hóa (Hứa Thuyên Nhân): cung-tượng-tinh tam hợp nhất · sinh niên tứ hóa = thể (tiên thiên định số) ·
        phi cung + tự hóa = dụng (hậu thiên biến số) · tự hóa là "dụng thần trong dụng thần".
      </div>

      {viChart && kt && (
        <>
          <div className="thc-actions">
            <button type="button" className="thc-save" onClick={saveChartImage} disabled={savingImg}>
              {savingImg ? 'Đang xuất…' : 'Lưu ảnh PNG'}
            </button>
          </div>
          <div className="thc-wrap" ref={chartRef}>
            <TuhoaChart chart={viChart} kt={kt} title={chartTitle} />
          </div>
        </>
      )}

      {/* ── Lai nhân cung ─────────────────────────────────── */}
      <section className="kt-section kt-lainhan">
        <h3>Lai nhân cung — {vi(ln.stemHan)} niên</h3>
        <div className="row">
          Can năm <b>{vi(ln.stemHan)}</b> tọa <b>{ln.palace.nameVi}</b> ({BRANCH_VI[ln.branch]}) →{' '}
          <b>{ln.palace.nameVi}</b> là lai nhân cung (hóa khí cung — gốc sinh niên tứ hóa, không do mình quyết định mà có).
        </div>
        <div className="row dim">
          Lai nhân = thể · đối cung <b>{ln.opposite.nameVi}</b> = dụng · trục hà đồ {vi(ln.axisLabel)}
        </div>
        <div className="row">
          Sinh thái không gian (tứ độ không gian — khí mạng đời này tụ ở đây):{' '}
          {ln.sinhThai.palaces.map((p) => (
            <span key={p.index} className={`kt-chip ${p.role === ln.sinhThai.the.role ? 'chip-the' : p.role === ln.sinhThai.dung.role ? 'chip-dung' : ''}`}>
              {p.nameVi}
              {p.role === ln.sinhThai.the.role && <i>·thể</i>}
              {p.role === ln.sinhThai.dung.role && <i>·dụng</i>}
            </span>
          ))}
        </div>
      </section>

      {/* ── Sinh niên tứ hóa = THỂ ────────────────────────── */}
      <section className="kt-section">
        <h3>Sinh niên tứ hóa — THỂ (tiên thiên định số)</h3>
        <div className="row dim">Định phú quý bần tiện chi cách — tĩnh, không lẫn vận hạn. "Lai dã thịnh niên, quy dã sinh niên".</div>
        <div className="kt-the-list">
          {kt.theTuHoa.map((t) => (
            <details key={t.mutagen} className="kt-card">
              <summary>
                <MutTag m={t.mutagen} />
                <b>{t.starVi}</b>
                {t.landing ? (
                  <>
                    → <b>{t.landing.nameVi}</b>
                    {t.isLaiNhanPalace && <span className="kt-badge badge-lainhan">lạc lai nhân</span>}
                    {t.groups.slice(0, 2).map((g) => <span key={g} className="kt-badge">{g}</span>)}
                  </>
                ) : <span className="dim">— sao vắng</span>}
              </summary>
              {t.xiangText && (
                <div className="kt-xiang">
                  {t.xiangText.split(/;\s*/).filter(Boolean).map((s, i) => (
                    <div key={i} className="hit-point">{s.replace(/^\d+\.\s*/, '')}</div>
                  ))}
                </div>
              )}
            </details>
          ))}
        </div>
      </section>

      {/* ── Hóa kỵ phân tích ──────────────────────────────── */}
      <section className="kt-section">
        <h3>Hóa kỵ phân tích ({kt.kyPhanTich.length})</h3>
        <div className="row dim">Kỵ không phải cứ thấy là hung — tùy lạc cung mà luận: thu tàng/quản thúc/khuy khiếm/duyên bạc.</div>
        {kt.kyXungMenh.length > 0 && (
          <div className="kt-warning">
            ⚠ {kt.kyXungMenh.length} kỵ xung Mệnh — phàm kỵ xung Mệnh tất kiến hung tượng (nguyên tắc 5):
            {kt.kyXungMenh.map((k, i) => (
              <div key={i} className="hit-point">{k.situations.find((s) => s.kind === 'xung-menh')?.note}</div>
            ))}
          </div>
        )}
        <div className="kt-ky-list">
          {kt.kyPhanTich.map((k, i) => (
            <details key={i} className="kt-card">
              <summary>
                <span className="dim">{k.flight.source.kind === 'sheng-nian' ? 'Sinh niên' : k.flight.source.palace.nameVi}</span>
                {' ─Kỵ '}{k.flight.starVi}→ <b>{k.flight.to?.nameVi}</b>
                {k.situations.map((s) => (
                  <span key={s.kind} className={`kt-badge badge-${s.kind}`}>{KY_SITUATION_VI[s.kind]}</span>
                ))}
              </summary>
              <div className="kt-xiang">
                {k.situations.map((s, j) => <div key={j} className="hit-point">{s.note}</div>)}
                {k.xungPalace && <div className="hit-point dim">Kỵ tọa {k.flight.to?.nameVi} xung {k.xungPalace.nameVi} (đối cung).</div>}
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* ── Tự hóa / thị đồng tự hóa ───────────────────────── */}
      <section className="kt-section">
        <h3>Tự hóa &amp; thị đồng tự hóa ({kt.tuHoaList.length})</h3>
        <div className="row dim">
          Dụng thần trong dụng thần — biến số do tự thân phát khởi; trọng tâm giải thích ở THỜI GIAN ứng số (đại vận/lưu niên), không phải tượng nghĩa.
        </div>
        <div className="kt-tu-list">
          {kt.tuHoaList.map((t, i) => (
            <details key={i} className="kt-card">
              <summary>
                <b>{t.palace.nameVi}</b>
                <span className={`kt-badge ${t.kind === 'tu-hoa' ? 'badge-tu' : 'badge-thidong'}`}>
                  {t.kind === 'tu-hoa' ? 'tự hóa' : 'thị đồng'}
                </span>
                <MutTag m={t.mutagen} />
                {t.starVi}
              </summary>
              {t.xiangText
                ? <div className="kt-xiang">{t.xiangText.split(/;\s*/).filter(Boolean).map((s, j) => <div key={j} className="hit-point">{s.replace(/^\d+\.\s*/, '')}</div>)}</div>
                : <div className="kt-xiang dim">Sao {t.starVi} tọa đối cung — hóa ra ngoài: "bất đoạn duyên khởi, lịch sử trùng diễn"; ứng số xem tại đại vận/lưu niên.</div>}
            </details>
          ))}
        </div>
      </section>

      {/* ── Song tượng ────────────────────────────────────── */}
      <section className="kt-section">
        <h3>Song tượng ({kt.songTuong.length})</h3>
        <div className="row dim">Hai hóa khác loại hội cùng một cung — tinh vi hơn đơn tượng. Va chạm thể-dụng (phục tượng gặp giao dịch tượng) là trọng điểm.</div>
        <div className="kt-st-list">
          {kt.songTuong.map((s, i) => (
            <details key={i} className="kt-card">
              <summary>
                <b>{s.palace.nameVi}</b>
                {s.members.filter((v, idx, arr) => arr.findIndex((x) => x.mutagen === v.mutagen) === idx).map((v) => (
                  <MutTag key={v.mutagen} m={v.mutagen} />
                ))}
                {s.theDungCollision && <span className="kt-badge badge-collision">thể-dụng va chạm</span>}
              </summary>
              <div className="kt-xiang">
                <div className="hit-point"><b>Nhân:</b> {s.nghia.nhan}</div>
                <div className="hit-point"><b>Sự/vật:</b> {s.nghia.suVat}</div>
                <div className="hit-point dim">
                  Thành viên: {s.members.map((m) => `${MUTAGEN_VI[m.mutagen]} ${m.the ? '(thể)' : ''} từ ${m.source}`).join(' · ')}
                </div>
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* ── Phi cung tĩnh động hợp tham ────────────────────── */}
      <section className="kt-section">
        <h3>Phi cung tứ hóa — DỤNG (tĩnh động hợp tham, 12 cung)</h3>
        <div className="row dim">
          Mỗi cung: xem tĩnh (bản cung + phục tượng sinh niên nếu có) rồi xem động (cung can phi 4 hóa). "Nhất động tức hữu cát hung".
        </div>
        <div className="kt-phi-list">
          {kt.phiByPalace.map((pc) => (
            <details key={pc.palace.index} className="kt-card">
              <summary>
                <b>{pc.palace.nameVi}</b>
                <span className="dim">({vi(pc.stemHan)})</span>
                {pc.theHoaHere.length > 0 && (
                  <span className="kt-badge badge-the">
                    phục tượng: {pc.theHoaHere.map((m) => MUTAGEN_VI[m]).join('')}
                  </span>
                )}
                {pc.hasTuHoa && <span className="kt-badge badge-tu">tự hóa</span>}
              </summary>
              <div className="kt-phi-flights">
                {pc.flights.map((f, i) => (
                  <details key={i} className="kt-flight">
                    <summary>
                      <MutTag m={f.mutagen} />
                      {f.starVi} → {f.isSelf ? <b>tự hóa (bản cung)</b> : f.isOppositeSource ? <b>{f.to?.nameVi} (thị đồng tự hóa)</b> : <b>{f.to?.nameVi ?? '—'}</b>}
                    </summary>
                    {f.xiangText && (
                      <div className="kt-xiang">
                        {f.xiangText.split(/;\s*/).filter(Boolean).map((s, j) => (
                          <div key={j} className="hit-point">{s.replace(/^\d+\.\s*/, '')}</div>
                        ))}
                      </div>
                    )}
                  </details>
                ))}
              </div>
            </details>
          ))}
        </div>
      </section>

      <div className="lp-footnote dim">
        Nguồn methodology: Hứa Thuyên Nhân《Khâm Thiên Tứ Hóa Tử Vi Đấu Số Cơ Sở》+《Mệnh Lý Học Chính Giải》(references/qintian-sihua).
        Tượng nghĩa cung×hóa dùng chung kho 672 (phi tinh hệ phái cùng gốc). Tầng động bàn đại hạn/lưu niên (ứng kỳ) — phase sau.
      </div>
      </>
      )}
    </div>
  );
}
