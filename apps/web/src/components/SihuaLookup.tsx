/**
 * Tra cứu tứ hóa 2 chiều + ý nghĩa luận.
 *  - Chế độ Can: chọn 1 trong 10 can → 4 hóa + nghĩa
 *  - Chế độ Sao: chọn sao → hóa nào/can nào tác động + nghĩa
 *  - Bảng tổng 10×4, click ô để jump tới chiều tương ứng
 */
import { useMemo, useState } from 'react';
import {
  SIHUA_TABLE, SIHUA_TABLE_ZZ, STEM_HAN, sihuaOfStem, sihuaOfStar, HOA_GENERAL,
  VI_NAME_BY_KEY, starWuXingOf, MUTAGEN_ORDER, MUTAGEN_VI,
  type StemKey, type MutagenKind,
} from '@school/index.ts';

const STEMS = Object.keys(SIHUA_TABLE) as StemKey[];

const STEM_VI_SHORT: Record<StemKey, string> = {
  jiaHeavenly: 'Giáp', yiHeavenly: 'Ất', bingHeavenly: 'Bính', dingHeavenly: 'Đinh',
  wuHeavenly: 'Mậu', jiHeavenly: 'Kỷ', gengHeavenly: 'Canh', xinHeavenly: 'Tân',
  renHeavenly: 'Nhâm', guiHeavenly: 'Quý',
};

/** Sao xuất hiện trong bảng tứ hóa, theo thứ tự Tử Vi hệ → Thiên Phủ hệ → phụ tinh. */
const STAR_ORDER = [
  'ziweiMaj', 'tianjiMaj', 'taiyangMaj', 'wuquMaj', 'tiantongMaj', 'lianzhenMaj',
  'taiyinMaj', 'tanlangMaj', 'jumenMaj', 'tianliangMaj', 'pojunMaj',
  'wenchangMin', 'wenquMin', 'zuofuMin', 'youbiMin',
];

const HOA_CLASS: Record<MutagenKind, string> = { lu: 'hoa-lu', quan: 'hoa-quan', ke: 'hoa-ke', ji: 'hoa-ji' };

function StarName({ starKey }: { starKey: string }) {
  const wx = starWuXingOf(starKey);
  return (
    <b className={wx ? `sl-star star-wx-${wx.primary}` : 'sl-star'} title={wx ? `Ngũ hành: ${wx.primary}${wx.secondary ? ' + ' + wx.secondary : ''}` : undefined}>
      {VI_NAME_BY_KEY[starKey] ?? starKey}
    </b>
  );
}

export function SihuaLookup({ birthStem, zz }: { birthStem?: StemKey; zz?: boolean }) {
  const TABLE = zz ? SIHUA_TABLE_ZZ : SIHUA_TABLE;
  const [mode, setMode] = useState<'stem' | 'star'>('stem');
  const [stem, setStem] = useState<StemKey>(birthStem ?? 'gengHeavenly');
  const [starKey, setStarKey] = useState<string>('tanlangMaj');

  const stemEntries = useMemo(() => sihuaOfStem(stem, TABLE), [stem, TABLE]);
  const starEntries = useMemo(() => sihuaOfStar(starKey, TABLE), [starKey, TABLE]);

  const pickCell = (s: StemKey, sk: string) => {
    setStem(s);
    setStarKey(sk);
    setMode('stem');
  };

  return (
    <div className="sihua-lookup">
      <div className="sl-modes">
        <button className={mode === 'stem' ? 'active' : ''} onClick={() => setMode('stem')}>Tra theo can</button>
        <button className={mode === 'star' ? 'active' : ''} onClick={() => setMode('star')}>Tra theo sao</button>
        {birthStem && (
          <button className="sl-jump" onClick={() => { setMode('stem'); setStem(birthStem); }}>
            Can năm sinh: {STEM_VI_SHORT[birthStem]}
          </button>
        )}
      </div>

      {mode === 'stem' && (
        <>
          <div className="sl-stem-grid">
            {STEMS.map((s) => (
              <button key={s} className={s === stem ? 'active' : ''} onClick={() => setStem(s)}>
                {STEM_VI_SHORT[s]}
              </button>
            ))}
          </div>
          <div className="sl-rows">
            {stemEntries.map((e) => (
              <div key={e.hoa} className="sl-row">
                <span className={`sl-hoa ${HOA_CLASS[e.hoa]}`}>{MUTAGEN_VI[e.hoa]}</span>
                <StarName starKey={e.starKey} />
                <span className="sl-meaning">{e.meaning ?? '—'}</span>
              </div>
            ))}
          </div>
        </>
      )}

      {mode === 'star' && (
        <>
          <div className="sl-star-grid">
            {STAR_ORDER.map((sk) => (
              <button key={sk} className={sk === starKey ? 'active' : ''} onClick={() => setStarKey(sk)}>
                {VI_NAME_BY_KEY[sk]}
              </button>
            ))}
          </div>
          <div className="sl-rows">
            {MUTAGEN_ORDER.map((hoa) => {
              const hits = starEntries.filter((e) => e.hoa === hoa);
              return (
                <div key={hoa} className="sl-row">
                  <span className={`sl-hoa ${HOA_CLASS[hoa]}`}>{MUTAGEN_VI[hoa]}</span>
                  {hits.length === 0 ? (
                    <span className="sl-meaning sl-none">— không can nào hóa {MUTAGEN_VI[hoa].toLowerCase()} sao này</span>
                  ) : (
                    hits.map((h) => (
                      <span key={h.stem} className="sl-hit">
                        <button className="sl-stem-link" onClick={() => { setMode('stem'); setStem(h.stem!); }}>
                          {STEM_VI_SHORT[h.stem!]}
                        </button>
                        <span className="sl-meaning">{h.meaning}</span>
                      </span>
                    ))
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      <details className="sl-general">
        <summary>Ý nghĩa tổng quát 4 hóa</summary>
        {MUTAGEN_ORDER.map((hoa) => (
          <p key={hoa}><span className={`sl-hoa ${HOA_CLASS[hoa]}`}>{MUTAGEN_VI[hoa]}</span> {HOA_GENERAL[hoa]}</p>
        ))}
      </details>

      <details className="sl-table-wrap">
        <summary>Bảng tổng 10 can × 4 hóa</summary>
        <table className="sl-table">
          <thead>
            <tr><th>Can</th>{MUTAGEN_ORDER.map((h) => <th key={h} className={HOA_CLASS[h]}>{MUTAGEN_VI[h]}</th>)}</tr>
          </thead>
          <tbody>
            {STEMS.map((s) => (
              <tr key={s} className={s === birthStem ? 'sl-birth-stem' : ''}>
                <th>{STEM_VI_SHORT[s]} <span className="sl-han">{STEM_HAN[s]}</span></th>
                {MUTAGEN_ORDER.map((h, i) => {
                  const sk = TABLE[s][i];
                  return (
                    <td key={h}>
                      <button
                        className={`sl-cell ${sk === starKey && mode === 'star' ? 'active' : ''}`}
                        onClick={() => pickCell(s, sk)}
                        title={`${STEM_VI_SHORT[s]} hóa ${MUTAGEN_VI[h]}: ${VI_NAME_BY_KEY[sk]}`}
                      >
                        {VI_NAME_BY_KEY[sk]}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="sl-note">Hàng can năm sinh được tô nền. Click ô để tra can/sao tương ứng.</p>
      </details>
    </div>
  );
}
