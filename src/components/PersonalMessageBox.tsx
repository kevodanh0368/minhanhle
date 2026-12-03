import { Heart } from 'lucide-react';
import { INVITATION } from '../data/invitation';

interface PersonalMessageBoxProps {
  recipient: string;
  message: string;
}

export function PersonalMessageBox({
  recipient,
  message,
}: PersonalMessageBoxProps) {
  return (
    <section
      aria-label="Tâm tư dành riêng cho khách mời"
      className="stationery-box rounded-[22px] p-1.5 sm:p-2"
    >
      <div className="stationery-box-inner rounded-[16px] bg-[#fffbfd] px-4 py-4 text-center sm:px-7 sm:py-5">
        <div className="flex items-center justify-center gap-1.5 text-[#b4768a]">
          <Heart className="h-3.5 w-3.5 fill-[#f3c7d4] text-[#c68e9e]" aria-hidden="true" />
          <span className="text-[11px] font-bold tracking-[0.18em] uppercase">
            Đôi lời gửi riêng tới {recipient}
          </span>
          <Heart className="h-3.5 w-3.5 fill-[#f3c7d4] text-[#c68e9e]" aria-hidden="true" />
        </div>

        <p className="mx-auto mt-2.5 max-w-2xl whitespace-pre-line text-sm font-medium leading-relaxed text-[#5a1a33] sm:text-base">
          {message}
        </p>

        <p className="font-script mt-2 text-2xl font-bold text-[#9e536d]">
          — {INVITATION.host}
        </p>
      </div>
    </section>
  );
}
