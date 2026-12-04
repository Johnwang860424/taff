import Pill from "@/components/Pill";
import type { DeliveryMethod } from "@/lib/order/validation";

const OPTIONS: { id: DeliveryMethod; label: string }[] = [
  { id: "shippable", label: "宅配到府" },
  { id: "pickup", label: "到店自取" },
];

/** 取貨方式切換；含限自取品項時固定為自取，只顯示說明 */
const CartDeliveryBadge = ({
  deliveryMethod,
  isForced,
  onDeliveryChange,
}: {
  deliveryMethod: DeliveryMethod;
  isForced: boolean;
  onDeliveryChange: (method: DeliveryMethod) => void;
}) => {
  if (isForced) {
    return (
      <div className="bg-primary-fixed rounded-soft px-3.5 py-[11px] text-[12.5px] lg:text-[13px] text-primary-dark mb-4 lg:mb-5">
        含限自取品項，本次訂單為「到店自取」。
      </div>
    );
  }

  return (
    <div className="flex gap-2.5 lg:gap-3 mb-[18px] lg:mb-6">
      {OPTIONS.map((option) => (
        <Pill key={option.id} active={deliveryMethod === option.id} onClick={() => onDeliveryChange(option.id)}>
          {option.label}
        </Pill>
      ))}
    </div>
  );
};

export default CartDeliveryBadge;
