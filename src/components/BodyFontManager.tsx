
'use client';

import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Locale } from '@/i18n-config';

export function BodyFontManager() {
  const params = useParams();
  const lang = params.lang as Locale;

  useEffect(() => {
    if (lang === 'ar') {
      document.body.classList.add('font-almarai');
      document.body.classList.remove('font-roboto');
    } else {
      document.body.classList.add('font-roboto');
      document.body.classList.remove('font-almarai');
    }
  }, [lang]);

  return null; // This component does not render anything
}
