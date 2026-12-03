import { useState } from 'react';
import { Check, Copy, ExternalLink, MapPin } from 'lucide-react';
import { INVITATION } from '../data/invitation';

export function VenueMapBox() {
  const [copied, setCopied] = useState(false);

  const handleCopyAddress = async () => {
    const fullAddress = `${INVITATION.venueName}, ${INVITATION.venueAddress}`;
    try {
      await navigator.clipboard.writeText(fullAddress);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      aria-label="Địa điểm tổ chức"
      className="stationery-box h-full rounded-[22px] p-1.5 sm:p-2"
    >
      <div className="stationery-box-inner flex h-full flex-col justify-between rounded-[16px] bg-white p-4 sm:p-5">
        <div>
          <div className="flex items-center justify-between gap-2 border-b border-dotted border-[#dfc0ca] pb-2.5">
            <h2 className="font-script text-2xl font-bold text-[#5a1a33] sm:text-3xl">
              Địa điểm tổ chức
            </h2>
            <MapPin className="h-4 w-4 text-[#c68e9e]" aria-hidden="true" />
          </div>

          <div className="mt-3">
            <p className="text-lg font-bold tracking-[0.04em] text-[#5a1a33] sm:text-xl">
              {INVITATION.venueName}
            </p>
            <p className="mt-0.5 text-xs font-semibold text-[#7e4c5c] sm:text-sm">
              {INVITATION.venueAddress}
            </p>
          </div>

          <div className="mt-3 overflow-hidden rounded-xl border border-[#e7ccd5] bg-[#f4f8ff]">
            <iframe
              title="Bản đồ THPT Quang Trung Đống Đa"
              src={INVITATION.mapsEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-44 w-full border-0 sm:h-48"
            />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <a
            href={INVITATION.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-[#5a1a33] px-3 py-2 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#732344] sm:text-sm"
          >
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            Chỉ đường
          </a>

          <button
            type="button"
            onClick={handleCopyAddress}
            className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#d6a2b1] bg-[#fdf3f6] px-3 py-2 text-xs font-semibold whitespace-nowrap text-[#5a1a33] transition-colors hover:bg-[#f8e4ea] sm:text-sm"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 shrink-0" />
                Đã sao chép
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 shrink-0" />
                Chép địa chỉ
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
