import SocialLinks from "@/components/SocialLinks";
import CoverImage from "@/components/CoverImage";
import { getSiteImageUrl } from "@/lib/site-images";

const MAP_SRC =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3652.9074767437846!2d120.43775407513047!3d23.714997890135084!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x346eb7ed35ed3bef%3A0x49409285425ead5a!2z5aGU6IqZ55Sc6bueIFRhZmYgRGVzc2VydO-8iOmgkOe0hOWItu-8iQ!5e0!3m2!1szh-TW!2stw!4v1770542101522!5m2!1szh-TW!2stw";

const STORY = [
  "塔芙成立於 2022 年，在虎尾一個安靜的巷子裡。由兩位熱愛甜點的職人創立，堅持使用最純粹的原料，將對甜點的熱情轉化為每一口的感動。",
];

const INFO = {
  services: { title: "服務項目", text: "預約制甜點、婚禮喜餅、節慶禮盒、企業訂製、Candy Bar" },
  address: { title: "地址", text: "雲林縣虎尾鎮林森路一段 157 巷 48 號" },
  hours: { title: "營業方式", text: "預約制，請先私訊確認" },
};

/** 一組資訊：小標 + 內容 (預設為內文段落) */
const InfoBlock = ({
  info,
  children,
}: {
  info: { title: string; text?: string };
  children?: React.ReactNode;
}) => (
  <div>
    <h3 className="text-[13px] text-primary font-medium mb-[7px]">{info.title}</h3>
    {info.text && <p className="text-[15px] leading-[1.7] text-on-surface">{info.text}</p>}
    {children}
  </div>
);

const Follow = ({ gap }: { gap: string }) => (
  <InfoBlock info={{ title: "追蹤我們" }}>
    <div className={`flex items-center ${gap} text-primary mt-1`}>
      <SocialLinks />
    </div>
  </InfoBlock>
);

const MapEmbed = ({ className }: { className: string }) => (
  <div className={`${className} rounded-soft overflow-hidden border border-ghost-line`}>
    <iframe className="w-full h-full border-0" src={MAP_SRC} title="地圖" loading="lazy" />
  </div>
);

const Brand = async () => {
  const imgSrc = await getSiteImageUrl("brand-story");

  return (
    <main>
      {/* ── 手機版 ─────────────────────────────────────────── */}
      <div className="lg:hidden">
        <div className="relative h-[220px] w-full">
          <CoverImage src={imgSrc} alt="塔芙甜點工作室" sizes="100vw" priority />
        </div>

        <div className="px-page pt-6 pb-8">
          <h1 className="font-serif text-[27px] text-on-surface mb-1">關於塔芙</h1>
          <p className="text-[13px] text-outline mb-5">虎尾 · 2022 年至今</p>

          <div className="flex flex-col gap-[15px] text-[15px] leading-[1.85] text-on-surface-variant">
            {STORY.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-7 flex flex-col gap-[22px]">
            <InfoBlock info={INFO.services} />
            <InfoBlock info={INFO.address}>
              <MapEmbed className="mt-3 w-full aspect-[16/10]" />
            </InfoBlock>
            <InfoBlock info={INFO.hours} />
            <Follow gap="gap-[18px]" />
          </div>
        </div>
      </div>

      {/* ── 桌機版 ─────────────────────────────────────────── */}
      <div className="hidden lg:flex min-h-[calc(100vh-75px)]">
        <div className="w-[44%] relative">
          <CoverImage src={imgSrc} alt="塔芙甜點工作室" sizes="44vw" priority />
        </div>

        <div className="w-[56%] px-[6vw] py-[72px]">
          <h1 className="font-serif text-[44px] text-on-surface mb-1">關於塔芙</h1>
          <p className="text-sm text-outline mb-[26px]">虎尾 · 2022 年至今</p>

          <div className="flex flex-col gap-4 max-w-[520px] text-[17px] leading-[1.85] text-on-surface-variant">
            {STORY.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-9 grid grid-cols-2 gap-7 max-w-[640px]">
            <InfoBlock info={INFO.services} />
            <InfoBlock info={INFO.hours} />
            <InfoBlock info={INFO.address} />
            <Follow gap="gap-4" />
          </div>

          <MapEmbed className="mt-8 w-full max-w-[640px] aspect-[2/1]" />
        </div>
      </div>
    </main>
  );
};

export default Brand;
