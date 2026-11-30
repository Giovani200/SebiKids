'use client';
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { useTranslation } from 'react-i18next';
import '../../i18n/client';

function ActivationConfirmation() {
  const { t } = useTranslation();
  const router = useRouter();
  const token = useSearchParams().get('token');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(token ? '' : t('activation.missingToken'));

  const confirmActivation = async () => {
    setIsSubmitting(true);
    setErrorMessage('');
    try {
      const response = await fetch('/api/auth/activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
      if (response.ok) {
        router.push('/confirmation-reussie');
        return;
      }
      const { message } = await response.json();
      setErrorMessage(message || t('activation.genericError'));
    } catch {
      setErrorMessage(t('activation.genericError'));
    }
    setIsSubmitting(false);
  };

  return (
    <div className="bg-white/90 p-8 rounded-2xl shadow-md max-w-md w-full border border-orange-200 text-center">
      <Image src="/images/sebi.webp" alt="Sebi" width={80} height={80} className="mx-auto mb-4 object-contain" />
      <h1 className="text-2xl font-bold text-orange-600 mb-4">{t('activation.title')}</h1>
      <p className="text-gray-700 mb-6">{t('activation.message')}</p>

      {errorMessage && (
        <p role="alert" className="mb-6 bg-orange-50 border-r-4 border-orange-500 text-orange-700 p-4 rounded-xl">
          {errorMessage}
        </p>
      )}

      <button
        type="button"
        onClick={confirmActivation}
        disabled={!token || isSubmitting}
        className="w-full py-3 bg-gradient-to-r from-orange-400 to-amber-500 text-white font-bold rounded-xl shadow-md hover:from-orange-500 hover:to-amber-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? t('activation.confirming') : t('activation.confirmButton')}
      </button>
    </div>
  );
}

export default function ActivatePage() {
  return (
    <div className="min-h-screen w-full bg-[#fdf2dd] py-16 px-4 flex items-center justify-center">
      <Suspense>
        <ActivationConfirmation />
      </Suspense>
    </div>
  );
}
