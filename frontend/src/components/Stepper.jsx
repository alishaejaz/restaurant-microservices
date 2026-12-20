export default function Stepper({ quantity, name, onChange, busy }) {
  return (
    <div className="stepper">
      <button disabled={busy} aria-label={`One less ${name}`} onClick={() => onChange(quantity - 1)}>−</button>
      <span data-testid="quantity">{quantity}</span>
      <button disabled={busy || quantity >= 50} aria-label={`One more ${name}`} onClick={() => onChange(quantity + 1)}>+</button>
    </div>
  );
}
