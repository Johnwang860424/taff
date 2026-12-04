"use client";

import { useCart } from "@/context/CartContext";
import { useOrderForm } from "@/hooks/useOrderForm";
import type { DeliveryMethod } from "@/lib/order/validation";
import SocialPlatformSelect from "./SocialPlatformSelect";

type TextField = {
  name: "name" | "phone" | "address";
  label: string;
  type: string;
  placeholder: string;
  required: boolean;
};

const nameAndPhone: TextField[] = [
  { name: "name", label: "姓名", type: "text", placeholder: "怎麼稱呼你", required: true },
  { name: "phone", label: "電話", type: "tel", placeholder: "0912 345 678", required: true },
];

const addressField = (deliveryMethod: DeliveryMethod): TextField =>
  deliveryMethod === "pickup"
    ? { name: "address", label: "地址（選填）", type: "text", placeholder: "自取可免填", required: false }
    : { name: "address", label: "寄送地址", type: "text", placeholder: "請填寫完整收件地址", required: true };

const inputClass = (hasError: boolean) =>
  `border-b ${hasError ? "border-error/60" : "border-ghost-line"} bg-transparent py-[9px] outline-none focus:border-primary transition-colors text-base text-on-surface placeholder:text-on-surface-variant/50`;

/** 欄位外框：標籤 (必填加 *)、輸入元件、錯誤訊息 */
const Field = ({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required: boolean;
  error?: string;
  children: React.ReactNode;
}) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-[12.5px] text-on-surface-variant">
      {label} {required && <span className="text-primary">*</span>}
    </label>
    {children}
    {error && <p className="text-xs text-error">{error}</p>}
  </div>
);

const CartOrderForm = ({
  deliveryMethod,
  onSubmitSuccess,
}: {
  deliveryMethod: DeliveryMethod;
  onSubmitSuccess: () => void;
}) => {
  const { totalPrice } = useCart();
  const { form, errors, submitError, pendingLabel, setField, normalizeSocialUsername, handleSubmit } =
    useOrderForm(deliveryMethod, onSubmitSuccess);
  const socialError = errors.socialPlatform ?? errors.socialUsername;

  const renderText = (field: TextField) => (
    <Field key={field.name} label={field.label} required={field.required} error={errors[field.name]}>
      <input
        type={field.type}
        name={field.name}
        value={form[field.name]}
        onChange={(e) => setField(field.name, e.target.value)}
        placeholder={field.placeholder}
        className={inputClass(!!errors[field.name])}
      />
    </Field>
  );

  return (
    <section>
      <h2 className="font-serif text-[19px] lg:text-2xl text-on-surface mb-4 lg:mb-[22px]">
        {deliveryMethod === "pickup" ? "取件資訊" : "收件資訊"}
      </h2>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {nameAndPhone.map(renderText)}

        <Field label="社群帳號（IG / FB）" required error={socialError}>
          <div className="flex gap-3 items-end">
            <SocialPlatformSelect
              value={form.socialPlatform}
              onChange={(platform) => setField("socialPlatform", platform)}
              hasError={!!socialError}
            />
            <input
              type="text"
              name="socialUsername"
              value={form.socialUsername}
              onChange={(e) => setField("socialUsername", e.target.value)}
              onBlur={normalizeSocialUsername}
              placeholder="方便我們聯絡你，例：@taff"
              className={`flex-1 min-w-0 ${inputClass(!!socialError)}`}
            />
          </div>
        </Field>

        {renderText(addressField(deliveryMethod))}

        <Field label="備註" required={false}>
          <textarea
            name="note"
            rows={2}
            value={form.note}
            onChange={(e) => setField("note", e.target.value)}
            className={`resize-none ${inputClass(false)}`}
            placeholder="口味偏好、取貨時間…"
          />
        </Field>

        {submitError && (
          <div className="rounded-soft border border-error/30 bg-error/5 px-4 py-3 flex flex-col gap-1">
            <p className="text-xs text-error font-medium mb-1">{submitError.title}</p>
            {submitError.items.map((msg, i) => (
              <p key={i} className="text-sm text-error">
                {msg}
              </p>
            ))}
          </div>
        )}

        {/* 送出：手機黏在 tab bar 上方，桌機收在表單卡內 */}
        <div className="sticky bottom-[calc(64px+env(safe-area-inset-bottom))] z-30 -mx-page px-page py-3 bg-surface-container border-t border-ghost-line mt-2 md:static md:z-auto md:m-0 md:mt-2 md:p-0 md:bg-transparent md:border-0">
          <button
            type="submit"
            disabled={!!pendingLabel}
            className="w-full bg-primary text-on-primary rounded-soft py-4 text-[15px] font-medium tracking-[0.04em] hover:bg-primary-dark active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {pendingLabel ?? `送出訂單 · $ ${totalPrice}`}
          </button>
        </div>
      </form>
    </section>
  );
};

export default CartOrderForm;
