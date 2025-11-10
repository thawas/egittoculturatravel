
"use client"

import Link from "next/link"
import { Twitter, Facebook, Instagram, Youtube, Sparkles, Phone, Mail, ArrowRight } from "lucide-react"
import { EgittoCulturaLogo } from "./Logo"
import type { SiteSettings } from "@/lib/types";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { useForm, type SubmitHandler } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { useToast } from "@/hooks/use-toast";
import { handleMailingListSubscription } from "@/app/actions";
import { usePathname } from 'next/navigation';
import { i18n } from "@/i18n-config";

// A simple component for social links to avoid repetition
const SocialLink = ({ href, children }: { href?: string, children: React.ReactNode }) => {
  if (!href) return null;
  return <Link href={href} target="_blank" rel="noopener noreferrer" className="opacity-70 hover:opacity-100 hover:text-accent transition-colors">{children}</Link>;
};

const subscribeSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
});
type SubscribeFormValues = z.infer<typeof subscribeSchema>;

function SubscribeForm({ dictionary }: { dictionary: any }) {
    const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<SubscribeFormValues>({
        resolver: zodResolver(subscribeSchema)
    });
    const { toast } = useToast();

    const onSubmit: SubmitHandler<SubscribeFormValues> = async (data) => {
        const result = await handleMailingListSubscription(data.email);
        if (result.success) {
            toast({
                title: "Success!",
                description: result.message || dictionary.subscribe_success,
            });
            reset();
        } else {
            toast({
                variant: "destructive",
                title: "Uh oh!",
                description: result.message || dictionary.subscribe_error,
            });
        }
    };

    return (
         <form onSubmit={handleSubmit(onSubmit)} className="w-full">
            <div className="relative flex items-center">
                <Mail className="absolute left-3 h-5 w-5 text-muted-foreground" />
                <Input
                    {...register("email")}
                    type="email"
                    placeholder={dictionary.your_email}
                    className="pl-10 pr-28 h-12 bg-background/20 border-white/30 placeholder:text-white/60 text-white"
                />
                <Button type="submit" disabled={isSubmitting} className="absolute right-1.5 h-9">
                    {isSubmitting ? '...' : <ArrowRight className="h-5 w-5" />}
                </Button>
            </div>
            {errors.email && <p className="text-sm text-destructive mt-2">{errors.email.message}</p>}
        </form>
    )
}

export default function Footer({ settings, dictionary }: { settings: SiteSettings, dictionary: any }) {
  const pathname = usePathname();
  const lang = pathname.split('/')[1] || i18n.defaultLocale;
  const cleanPhoneNumber = settings?.contactPhone?.replace(/\D/g, '');
  const footerLogo = settings?.footerLogoUrl || settings?.logoUrl;

  return (
    <footer style={{ backgroundColor: 'var(--footer-background)', color: 'var(--footer-foreground)' }}>
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center md:text-left">
          <div className="md:col-span-1">
             <Link href={`/${lang}`} className="flex items-center justify-center md:justify-start gap-2 text-xl font-bold">
              {footerLogo ? (
                 <div className="relative h-14 w-48">
                    <Image 
                        src={footerLogo} 
                        alt={settings.logoAltText} 
                        fill
                        className="object-contain"
                    />
                </div>
              ) : (
                <EgittoCulturaLogo />
              )}
            </Link>
            <p className="mt-2 text-sm opacity-70">
              {dictionary.tagline}
            </p>
             <div className="mt-4 flex justify-center md:justify-start space-x-4">
              <SocialLink href={settings.socialTwitter}><Twitter /></SocialLink>
              <SocialLink href={settings.socialFacebook}><Facebook /></SocialLink>
              <SocialLink href={settings.socialInstagram}><Instagram /></SocialLink>
              <SocialLink href={settings.socialYoutube}><Youtube /></SocialLink>
            </div>
          </div>
          <div>
            <h3 className="font-semibold tracking-wider uppercase text-accent">{dictionary.quick_links}</h3>
            <ul className="mt-2 space-y-1">
              <li><Link href={`/${lang}/tours`} className="opacity-70 hover:opacity-100 hover:text-accent transition-colors">{dictionary.tours_link || 'Tours'}</Link></li>
               <li><Link href={`/${lang}/about`} className="opacity-70 hover:opacity-100 hover:text-accent transition-colors">{dictionary.about_link || 'About Us'}</Link></li>
               <li><Link href={`/${lang}/blog`} className="opacity-70 hover:opacity-100 hover:text-accent transition-colors">{dictionary.blog_link || 'Blog'}</Link></li>
              <li><Link href={`/${lang}/plan`} className="opacity-70 hover:opacity-100 hover:text-accent transition-colors flex items-center gap-1.5 justify-center md:justify-start"><Sparkles className="h-4 w-4"/>{dictionary.plan_link || 'Plan a Trip'}</Link></li>
              <li><Link href={`/${lang}/contact`} className="opacity-70 hover:opacity-100 hover:text-accent transition-colors">{dictionary.contact_link || 'Contact'}</Link></li>
            </ul>
          </div>
           <div>
            <h3 className="font-semibold tracking-wider uppercase text-accent">{dictionary.join_newsletter}</h3>
             <p className="mt-2 text-sm opacity-70 mb-4">
                {dictionary.newsletter_subtitle}
            </p>
            <SubscribeForm dictionary={dictionary} />
          </div>
          <div>
            <h3 className="font-semibold tracking-wider uppercase text-accent">{dictionary.contact}</h3>
             <ul className="mt-2 space-y-2">
              {settings?.contactPhone && (
                 <li>
                    <a href={`https://wa.me/${cleanPhoneNumber}`} target="_blank" rel="noopener noreferrer" className="opacity-70 hover:opacity-100 hover:text-accent transition-colors flex items-center gap-1.5 justify-center md:justify-start">
                      <Phone className="h-4 w-4"/><span>{dictionary.whatsapp}</span>
                    </a>
                 </li>
              )}
               {settings?.contactEmail && (
                 <li><a href={`mailto:${settings.contactEmail}`} className="opacity-70 hover:opacity-100 hover:text-accent transition-colors flex items-center gap-1.5 justify-center md:justify-start"><Mail className="h-4 w-4"/>{dictionary.email_us}</a></li>
              )}
               {settings?.address && (
                 <li className="opacity-70">{settings.address}</li>
              )}
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-white/10 pt-4 text-center text-sm opacity-60 flex flex-col md:flex-row justify-between items-center">
          <p>&copy; {new Date().getFullYear()} {settings.siteName}. {dictionary.copyright}</p>
           <p>Powered, developed & designed by <a href="https://hawasdesign.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-accent">hawasdesign.com</a></p>
        </div>
      </div>
    </footer>
  )
}
