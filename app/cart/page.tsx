"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import type { DeliveryMethod } from "@/lib/order/validation";
import { SOCIAL_LINKS, SocialIcon } from "@/components/SocialLinks";
import CartDeliveryBadge from "@/components/cart/CartDeliveryBadge";
import CartItemList from "@/components/cart/CartItemList";
import CartOrderForm from "@/components/cart/CartOrderForm";

const { instagram } = SOCIAL_LINKS;

const OrderSubmitted = () => (
  <main className="min-h-[70vh] flex items-center justify-center px-6 py-14">
    <div className="flex flex-col items-center text-center gap-2">
      <div className="w-14 h-14 md:w-[62px] md:h-[62px] rounded-full bg-primary-fixed flex items-center justify-center mb-1.5">
        <Check size={28} strokeWidth={1.6} className="text-primary" />
      </div>
      <h1 className="font-serif text-2xl md:text-[34px] text-on-surface">訂單已送出</h1>
      <p className="text-sm md:text-base leading-[1.8] text-on-surface-variant">
        謝謝你的訂購。
        <br className="md:hidden" />
        再麻煩私訊我們，確認匯款與後續細節。
      </p>

      <div className="flex flex-col md:flex-row gap-2.5 md:gap-3 w-full max-w-[280px] md:w-auto md:max-w-none mt-5">
        <a
          href={instagram.href}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-center gap-2 border border-primary text-primary rounded-soft px-6 py-[13px] text-sm hover:bg-surface-container transition-colors"
        >
          <SocialIcon path={instagram.icon} className="w-[17px] h-[17px]" />
          Instagram 私訊
        </a>
        <Link
          href="/menu"
          className="text-sm text-on-surface-variant underline underline-offset-[3px] py-1.5 md:no-underline md:border md:border-ghost-line md:rounded-soft md:px-6 md:py-[13px] md:hover:bg-surface-container md:transition-colors"
        >
          繼續選購
        </Link>
      </div>
    </div>
  </main>
);

const EmptyCart = () => (
  <main className="min-h-[70vh] flex flex-col items-center justify-center gap-4 px-6 text-center">
    <ShoppingBag size={44} strokeWidth={1.2} className="text-outline" />
    <p className="font-serif text-xl md:text-2xl text-on-surface-variant">購物車是空的</p>
    <Link
      href="/menu"
      className="bg-primary text-on-primary rounded-soft px-7 py-3 text-sm md:text-[15px] hover:bg-primary-dark transition-colors"
    >
      去挑幾款甜點
    </Link>
  </main>
);

export default function CartPage() {
  const { items } = useCart();
  const [submitted, setSubmitted] = useState(false);
  const [userDeliveryChoice, setUserDeliveryChoice] = useState<DeliveryMethod>("shippable");

  // 含限自取品項時強制到店自取
  const isForced = items.some((i) => i.category === "pickupOnly");
  const deliveryMethod: DeliveryMethod = isForced ? "pickup" : userDeliveryChoice;

  if (submitted) return <OrderSubmitted />;
  if (items.length === 0) return <EmptyCart />;

  return (
    <main className="px-page pt-6 md:pb-8 lg:px-12 lg:pt-16 lg:pb-[90px]">
      <div className="lg:max-w-[1040px] lg:mx-auto">
        <h1 className="font-serif text-[27px] lg:text-[44px] text-on-surface mb-4 lg:mb-7">購物車</h1>

        <div className="grid lg:grid-cols-[1.15fr_1fr] gap-6 lg:gap-16 lg:items-start">
          <div>
            <CartDeliveryBadge
              deliveryMethod={deliveryMethod}
              isForced={isForced}
              onDeliveryChange={setUserDeliveryChoice}
            />
            <CartItemList />
          </div>

          <div className="pt-6 border-t border-ghost-line lg:pt-8 lg:border-t-0 lg:bg-surface-container lg:border lg:border-ghost-line lg:rounded-md lg:p-8">
            <CartOrderForm deliveryMethod={deliveryMethod} onSubmitSuccess={() => setSubmitted(true)} />
          </div>
        </div>
      </div>
    </main>
  );
}
