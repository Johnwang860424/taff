import Image from "next/image";

/**
 * 填滿父層 (父層需 relative) 的封面圖。
 * 沒有圖片時：placeholder 為 true 顯示主色淡底色塊，否則不顯示。
 */
const CoverImage = ({
  src,
  alt,
  sizes,
  priority,
  placeholder = false,
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  placeholder?: boolean;
}) => {
  if (src) {
    return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />;
  }
  return placeholder ? <div className="absolute inset-0 bg-primary-fixed" /> : null;
};

export default CoverImage;
