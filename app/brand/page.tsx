import Brand from '@/components/brand/Brand';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '關於塔芙 | Taff 甜點工作室',
  description: '塔芙成立於 2022 年，在虎尾一個安靜的巷子裡。由兩位熱愛甜點的職人創立，堅持使用最純粹的原料，將對甜點的熱情轉化為每一口的感動',
};

// 圖片網址走 tag 快取 ("site-images")，每次請求渲染成本很低；
// 保持動態是為了 build 時不需要連資料庫

export const dynamic = 'force-dynamic';

export default function Page() {
  return <Brand />;
}
