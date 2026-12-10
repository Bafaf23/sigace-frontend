import { faInfo } from "@fortawesome/free-solid-svg-icons";
import Icon from "./Icon";
export default function ViewInfo({
  info,
  label,
  icon,
  className = "text-zinc-700 dark:text-zinc-200",
}) {
  return (
    <div className="flex flex-col items-start">
      <label className="text-sm text-zinc-500 dark:text-zinc-400 capitalize flex gap-1 items-center">
        {icon && <Icon icon={icon} />}
        {label}
      </label>
      <p className={`font-bold ${className}`}>{info || "sin registro"}</p>
    </div>
  );
}
