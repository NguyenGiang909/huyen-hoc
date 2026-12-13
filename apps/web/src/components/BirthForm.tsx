import { GIO_SINH, type BirthInput, type CalSystem } from '../lib/ziwei';

/** Chọn hệ lịch âm khi an sao/gieo quẻ — VN (điểm sóc UTC+7) hay TQ (engine gốc UTC+8). */
export function CalPicker({ value, onChange }: { value: CalSystem; onChange: (c: CalSystem) => void }) {
  return (
    <label>
      Lịch âm
      <select value={value} onChange={(e) => onChange(e.target.value as CalSystem)}>
        <option value="vn">Việt Nam</option>
        <option value="cn">Trung Quốc</option>
      </select>
    </label>
  );
}

interface Props {
  value: BirthInput;
  onChange: (v: BirthInput) => void;
  children?: React.ReactNode; // slot thêm control riêng từng tab
}

/** Form nhập liệu dùng chung: ngày dương + giờ (12 canh giờ) + giới tính. */
export function BirthForm({ value, onChange, children }: Props) {
  return (
    <div className="birth-form">
      <label>
        Ngày sinh (dương lịch)
        <input
          type="date"
          value={value.dateStr}
          onChange={(e) => onChange({ ...value, dateStr: e.target.value })}
        />
      </label>
      <label>
        Giờ sinh
        <select
          value={value.timeIndex}
          onChange={(e) => onChange({ ...value, timeIndex: Number(e.target.value) })}
        >
          {GIO_SINH.map((g) => (
            <option key={g.index} value={g.index}>{g.label}</option>
          ))}
        </select>
      </label>
      <label>
        Giới tính
        <select
          value={value.gender}
          onChange={(e) => onChange({ ...value, gender: e.target.value as 'male' | 'female' })}
        >
          <option value="male">Nam</option>
          <option value="female">Nữ</option>
        </select>
      </label>
      {children}
    </div>
  );
}
