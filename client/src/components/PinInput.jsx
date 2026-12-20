// 4-digit PIN field, shown as dots with wide spacing
export default function PinInput({ value, onChange, autoFocus, id = 'pin' }) {
  return (
    <input
      id={id}
      type="password"
      inputMode="numeric"
      autoComplete="off"
      autoFocus={autoFocus}
      maxLength={4}
      placeholder="••••"
      className="input w-40 text-center text-2xl tracking-[0.75em]"
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 4))}
    />
  );
}
