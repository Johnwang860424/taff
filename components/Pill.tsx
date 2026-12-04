import type { ButtonHTMLAttributes } from "react";

const SIZES = {
  sm: "px-[18px] py-[9px] text-sm active:scale-[0.97]",
  md: "px-[22px] py-[11px] text-[15px] active:scale-[0.98] hover:border-primary",
};

/** 分類/選項切換用的按鈕：選中時為實心主色 */
const Pill = ({
  active,
  size = "sm",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { active: boolean; size?: keyof typeof SIZES }) => (
  <button
    type="button"
    {...props}
    className={`rounded-soft border transition-all ${SIZES[size]} ${
      active ? "bg-primary border-primary text-on-primary" : "bg-transparent border-ghost-line text-primary"
    }`}
  />
);

export default Pill;
