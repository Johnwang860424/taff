
import Home from '@/components/home/Home';

// 本週推薦要顯示即時庫存，所以每次請求渲染 (品項與圖片本身走 tag 快取)
export const dynamic = 'force-dynamic';

export default function Page() {
  return <Home />;
}
