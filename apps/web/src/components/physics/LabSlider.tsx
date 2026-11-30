/** Thanh trượt có nhãn và giá trị, dùng chung cho các mô phỏng vật lý */
export function LabSlider({
  label,
  text,
  value,
  onChange,
  ...range
}: {
  label: string;
  /** Giá trị đã định dạng kèm đơn vị */
  text: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step: number;
}) {
  return (
    <label className="block space-y-1 text-sm">
      <span className="flex items-baseline justify-between gap-2">
        <span className="font-medium">{label}</span>
        <span className="tabular font-mono text-xs text-muted">{text}</span>
      </span>
      <input
        type="range"
        {...range}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[var(--accent)]"
      />
    </label>
  );
}
