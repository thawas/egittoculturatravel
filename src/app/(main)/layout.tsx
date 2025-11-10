
import type { Metadata } from 'next';
import ScrollToTop from '@/components/ScrollToTop';
import { getSiteSettings, getLocalizationSettings } from '@/lib/data';
import { hexToHsl } from '@/lib/utils';
import { i18n, type Locale } from '@/i18n-config';
import { getDictionary } from '@/get-dictionary';
import Topbar from '@/components/Topbar';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { CurrencyProvider } from '@/context/CurrencyContext';

// This layout is a placeholder that will be replaced by the internationalized layout
export default function MainLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
