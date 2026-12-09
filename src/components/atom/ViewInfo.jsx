export default function ViewInfo({ info, label }) {
  return (
    <div>
      <label className="text-sm text-zinc-500 dark:text-zinc-400 capitalize">
        {label}
      </label>
      <p className="text-zinc-700 dark:text-zinc-200 font-bold">
        {info || "sin registro"}
      </p>
    </div>
  );
}
