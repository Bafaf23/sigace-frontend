export default function ViewInfo({ info, label }) {
  return (
    <div>
      <label className="text-sm text-zinc-500 capitalize">{label}</label>
      <p className="text-zinc-700 font-bold">{info || "sin registro"}</p>
    </div>
  );
}
