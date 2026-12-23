import Image from "next/image";
import { TRADING_SCREENS } from "@/lib/tradingScreens";

/** The Desk screenshot: whole on wide screens; on phones, only the part named
    by `phoneCrop` (the waiting order), at a size that can be read. */
export default function DeskShot() {
  const { src, alt, width, height, phoneCrop: crop } = TRADING_SCREENS.desk;
  return (
    <figure className="-mx-gutter mt-8 lg:mx-0 lg:mt-14">
      {crop && (
        <div
          className="relative overflow-hidden sm:hidden"
          style={{ aspectRatio: `${crop.width * width} / ${crop.height * height}` }}
        >
          <Image
            alt={alt}
            className="absolute max-w-none"
            height={height}
            sizes={`${Math.round(100 / crop.width)}vw`}
            src={src}
            style={{
              width: `${100 / crop.width}%`,
              height: "auto",
              left: `${(-100 * crop.left) / crop.width}%`,
              top: `${(-100 * crop.top) / crop.height}%`
            }}
            width={width}
          />
        </div>
      )}
      <Image
        alt={alt}
        className={`h-auto w-full lg:rounded-[14px] ${crop ? "hidden sm:block" : ""}`}
        height={height}
        sizes="(min-width: 1440px) 1280px, 100vw"
        src={src}
        width={width}
      />
      <figcaption className="mt-3 px-gutter text-[15px] text-quiet lg:px-0">The Desk, with sample data.</figcaption>
    </figure>
  );
}
