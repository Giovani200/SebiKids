'use client';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';

function ActivationSuccess() {
  const { t } = useTranslation();

  return (
    <div className="bg-white/90 p-8 rounded-2xl shadow-md max-w-md w-full border border-orange-200 text-center">
      <Image src="/images/sebi.webp" alt={t('confirmation.sebiAlt')} width={80} height={80} className="mx-auto mb-4 object-contain" />
      <div className="text-orange-500 text-5xl mb-4">✓</div>
      <h1 className="text-2xl font-bold text-orange-600 mb-4">{t('confirmation.title')} 🎉</h1>
      <p className="text-gray-700 mb-6">{t('confirmation.message')}</p>
      <Link
        href="/login"
        className="inline-flex items-center bg-gradient-to-r from-orange-200 to-amber-300 hover:from-orange-300 hover:to-amber-400 text-orange-800 font-bold py-3 px-8 rounded-full transition-all duration-300 hover:scale-105 shadow-sm border border-orange-200"
      >
        <span className="mr-2">🎮</span>
        {t('confirmation.loginButton')}
      </Link>
    </div>
  );
}

function ActivationConfirmation() {
  const { t } = useTranslation();
  const token = useSearchParams().get('token');
  const [isActivated, setIsActivated] = useState(false);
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
        setIsActivated(true);
        return;
      }
      const { message } = await response.json();
      setErrorMessage(message || t('activation.genericError'));
    } catch {
      setErrorMessage(t('activation.genericError'));
    }
    setIsSubmitting(false);
  };

  if (isActivated) return <ActivationSuccess />;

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
