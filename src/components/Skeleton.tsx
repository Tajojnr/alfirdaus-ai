'use client';

import React from 'react';
import Image from 'next/image';
import { LoaderCircle } from 'lucide-react';

export function ChatSkeleton() {
  return (
    <div className="flex h-dvh w-full items-center justify-center bg-[#090A0B]">
      <div className="premium-enter flex flex-col items-center gap-5 text-center">
        <div className="relative flex h-14 w-14 items-center justify-center">
          <Image src="/alfirdaus-logo.png" alt="Alfirdaus AI" width={56} height={56} className="h-14 w-14 object-contain" />
          <LoaderCircle
            aria-hidden="true"
            className="absolute -inset-1 h-[calc(100%+8px)] w-[calc(100%+8px)] animate-spin text-emerald-300/70"
            strokeWidth={1}
          />
        </div>
        <div className="space-y-2">
          <h3 className="font-arabic text-base font-semibold tracking-wide text-slate-100">
            الفردوس الذكي للأكاديميين
          </h3>
          <p className="font-arabic text-xs text-slate-400">
            جاري تحضير بيئة العمل الأكاديمية...
          </p>
        </div>
      </div>
    </div>
  );
}

export default ChatSkeleton;