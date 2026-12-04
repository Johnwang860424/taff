"use client";

import { useState } from "react";
import { z } from "zod";
import { useCart } from "@/context/CartContext";
import { SOCIAL_PLATFORMS, SOCIAL_PLATFORM_IDS, extractUsername } from "@/lib/social";
import { isSocialAccountMissing, postOrder, type SubmitError } from "@/lib/order/client";
import type { DeliveryMethod, OrderForm } from "@/lib/order/validation";

export type OrderFormData = OrderForm;
export type { SubmitError };
type FieldErrors = Partial<Record<keyof OrderFormData, string>>;

const EMPTY_FORM: OrderFormData = {
  name: "",
  phone: "",
  address: "",
  note: "",
  socialPlatform: "instagram",
  socialUsername: "",
};

const SOCIAL_FIELDS: (keyof OrderFormData)[] = ["socialPlatform", "socialUsername"];

const formSchema = (deliveryMethod: DeliveryMethod) =>
  z
    .object({
      name: z.string().min(1, "請輸入姓名"),
      phone: z
        .string()
        .min(1, "請輸入電話")
        .regex(/^09\d{8}$/, "電話格式錯誤，請輸入 09 開頭的 10 碼手機號碼"),
      address: deliveryMethod === "shippable" ? z.string().min(1, "請輸入收件地址") : z.string(),
      note: z.string(),
      socialPlatform: z.enum(SOCIAL_PLATFORM_IDS),
      socialUsername: z.string().min(1, "請輸入帳號名稱"),
    })
    .superRefine((data, ctx) => {
      const { label, usernamePattern } = SOCIAL_PLATFORMS[data.socialPlatform];
      if (!usernamePattern.test(extractUsername(data.socialPlatform, data.socialUsername))) {
        ctx.addIssue({
          code: "custom",
          message: `找不到有效的 ${label} 帳號，請輸入帳號名稱或貼上個人主頁網址`,
          path: ["socialUsername"],
        });
      }
    });

/** 每個欄位只保留第一則錯誤訊息 */
const firstErrors = (error: z.ZodError): FieldErrors =>
  Object.fromEntries(
    Object.entries(z.flattenError(error).fieldErrors).map(([field, messages]) => [
      field,
      (messages as string[] | undefined)?.[0],
    ]),
  );

const STEP_LABELS = { validating: "驗證帳號中...", submitting: "送出中..." };

/** 購物車結帳表單：欄位狀態、驗證、社群帳號檢查與送出訂單 */
export function useOrderForm(deliveryMethod: DeliveryMethod, onSubmitSuccess: () => void) {
  const { items, clearCart } = useCart();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<SubmitError | null>(null);
  const [step, setStep] = useState<keyof typeof STEP_LABELS | null>(null);

  /** 更新欄位並清掉該欄位的錯誤 (社群平台/帳號的錯誤一起清) */
  const setField = <K extends keyof OrderFormData>(field: K, value: OrderFormData[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    const cleared = SOCIAL_FIELDS.includes(field) ? SOCIAL_FIELDS : [field];
    setErrors((prev) => ({ ...prev, ...Object.fromEntries(cleared.map((f) => [f, undefined])) }));
  };

  /** 離開帳號欄位時，把貼上的網址 / @帳號 整理成帳號名稱 */
  const normalizeSocialUsername = () =>
    setForm((prev) => ({
      ...prev,
      socialUsername: extractUsername(prev.socialPlatform, prev.socialUsername),
    }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = formSchema(deliveryMethod).safeParse(form);
    if (!parsed.success) {
      setErrors(firstErrors(parsed.error));
      return;
    }
    setErrors({});
    setSubmitError(null);

    const { socialPlatform } = form;
    const socialUsername = extractUsername(socialPlatform, form.socialUsername);
    try {
      setStep("validating");
      if (await isSocialAccountMissing(socialPlatform, socialUsername)) {
        setSubmitError({
          title: "帳號驗證失敗",
          items: [`找不到 ${SOCIAL_PLATFORMS[socialPlatform].label} 帳號「${socialUsername}」，請確認後再試。`],
        });
        return;
      }

      setStep("submitting");
      const error = await postOrder({ form: { ...form, socialUsername }, deliveryMethod, items });
      if (error) {
        setSubmitError(error);
        return;
      }
      clearCart();
      onSubmitSuccess();
    } catch (err) {
      console.error(err);
      setSubmitError({ title: "網路錯誤", items: ["網路錯誤，請稍後再試。"] });
    } finally {
      setStep(null);
    }
  };

  return {
    form,
    errors,
    submitError,
    /** 送出中顯示的按鈕文字；未送出時為 null */
    pendingLabel: step && STEP_LABELS[step],
    setField,
    normalizeSocialUsername,
    handleSubmit,
  };
}
