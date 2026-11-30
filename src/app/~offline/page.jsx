'use client';
import Image from 'next/image';
import { useTranslation } from 'react-i18next';

export default function OfflinePage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen w-full bg-[#fdf2dd] py-16 px-4 flex items-center justify-center">
      <div className="bg-white/90 p-8 rounded-2xl shadow-md max-w-md w-full border border-orange-200 text-center">
        <Image src="/images/sebi.webp" alt="Sebi" width={80} height={80} className="mx-auto mb-4 object-contain" />
        <h1 className="text-2xl font-bold text-orange-600 mb-4">{t('offline.title')}</h1>
        <p className="text-gray-700">{t('offline.message')}</p>
      </div>
    </div>
  );
}
