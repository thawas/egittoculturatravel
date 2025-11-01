
'use client';

import { useCurrency } from '@/context/CurrencyContext';

interface PriceProps {
  amount: number;
}

export default function Price({ amount }: PriceProps) {
  const { formatPrice } = useCurrency();
  return <>{formatPrice(amount)}</>;
}

    