
'use client'

import { SiteSettings, Category } from "@/lib/definitions";
import { Facebook, Instagram, Twitter, Youtube, Mail, Phone, MapPin, Send } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormMessage } from "./ui/form";
import { saveSubscriberClient, getCategoriesClient } from "@/lib/client-data";
import { useToast } from "@/hooks/use-toast";
import { useTransition, useState, useEffect, useMemo } from "react";
import { firestore } from '@/firebase/client';
import { doc, getDoc } from 'firebase/firestore';
import { Locale, i18n } from "@/i18n-config";
import { useDictionary } from "@/context/DictionaryContext";


const formSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
});

type SubscriberFormValues = z.infer<typeof formSchema>;

export const Footer = ({ lang }: { lang: Locale }) => {
  const { dictionary } = useDictionary();
  const [isPending, startTransition] = useTransition();
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const fetchFooterData = async () => {
        try {
            const settingsDoc = getDoc(doc(firestore, "settings/site"));
            const categoriesData = getCategoriesClient();
            const [settingsSnap, allCategoriesData] = await Promise.all([settingsDoc, categoriesData]);

            if (settingsSnap.exists()) {
                setSettings(settingsSnap.data() as SiteSettings);
            }
            setCategories(allCategoriesData);
        } catch (error) {
            console.error("Failed to fetch settings/categories for footer:", error);
        }
    };
    fetchFooterData();
  }, []);

  const { parentCategories, childCategoriesByParentId } = useMemo(() => {
    const parents: Category[] = [];
    const childrenByParent: Record<string, Category[]> = {};

    categories.forEach(cat => {
      if (cat.parentId) {
        if (!childrenByParent[cat.parentId]) {
          childrenByParent[cat.parentId] = [];
        }
        childrenByParent[cat.parentId].push(cat);
      } else {
        parents.push(cat);
      }
    });
    
    parents.sort((a,b) => (a.name?.['en'] || a.slug?.['en'] || '').localeCompare(b.name?.['en'] || b.slug?.['en'] || ''));

    for (const parentId in childrenByParent) {
        childrenByParent[parentId].sort((a,b) => (a.name?.['en'] || a.slug?.['en'] || '').localeCompare(b.name?.['en'] || b.slug?.['en'] || ''));
    }

    return { parentCategories: parents, childCategoriesByParentId: childrenByParent };
  }, [categories]);

  const getLinkPath = (href: string) => {
    const currentLang = lang || i18n.defaultLocale;
    return href === '/' ? `/${currentLang}` : `/${currentLang}${href}`;
  }

  const siteName = settings?.siteName || "Egitto Cultura Travel";
  const logoUrl = settings?.footerLogoUrl || settings?.logoUrl || "https://firebasestorage.googleapis.com/v0/b/studio-3170562365-9c0cd.appspot.com/o/Hawas-websitec-white.png?alt=media&token=8b8b3a97-9e4b-4a6f-923f-011c75027c8a";
  
  const form = useForm<SubscriberFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = (data: SubscriberFormValues) => {
    startTransition(async () => {
      try {
        await saveSubscriberClient(data.email);
        toast({
          title: dictionary.footer.newsletter.success_title || "Subscribed!",
          description: dictionary.footer.newsletter.success_description || "Thank you for subscribing to our newsletter.",
        });
        form.reset();
      } catch (error) {
        toast({
          variant: "destructive",
          title: dictionary.footer.newsletter.error_title || "Error",
          description: (error as Error).message || dictionary.footer.newsletter.error_description,
        });
      }
    });
  };

  const footerStyle = {
    backgroundColor: settings?.footerBackgroundColor || '#18181b', // zinc-900
    color: settings?.footerFontColor || '#a1a1aa' // zinc-400
  };

  const socialLinks = [
      { href: settings?.socialFacebook, Icon: Facebook },
      { href: settings?.socialInstagram, Icon: Instagram },
      { href: settings?.socialTwitter, Icon: Twitter },
      { href: settings?.socialYoutube, Icon: Youtube },
  ];
  
  if (!dictionary) {
    return <footer style={footerStyle} className="text-sm h-96"></footer>;
  }

  return (
    <footer style={footerStyle} className="text-sm">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Column 1: Logo & Info */}
            <div className="space-y-4">
                <Link href={getLinkPath('/')} className="inline-block">
                     <Image src={logoUrl} alt={`${siteName} Logo`} width={180} height={63} />
                </Link>
                <p>{dictionary.footer.description}</p>
                 <div className="flex space-x-2">
                    {socialLinks.map(({ href, Icon }) => (
                        href && <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors">
                            <Icon className="h-4 w-4" />
                        </a>
                    ))}
                </div>
            </div>

            {/* Column 2: Links */}
            <div>
                <h3 className="font-bold text-white mb-4 uppercase">{dictionary.footer.links.title}</h3>
                <ul className="space-y-2">
                    <li><Link href={getLinkPath('/')} className="hover:text-white transition-colors">{dictionary.navigation.home}</Link></li>
                    <li><Link href={getLinkPath('/tours')} className="hover:text-white transition-colors">{dictionary.navigation.tours}</Link></li>
                    <li><Link href={getLinkPath('/blog')} className="hover:text-white transition-colors">{dictionary.navigation.blog}</Link></li>
                    <li><Link href={getLinkPath('/about')} className="hover:text-white transition-colors">{dictionary.navigation.about}</Link></li>
                     <li><Link href={getLinkPath('/testimonials')} className="hover:text-white transition-colors">{dictionary.navigation.testimonials}</Link></li>
                    <li><Link href={getLinkPath('/contact')} className="hover:text-white transition-colors">{dictionary.navigation.contact}</Link></li>
                </ul>
            </div>

             {/* Column 3: Tour Types */}
            <div>
                 <h3 className="font-bold text-white mb-4 uppercase">{dictionary.footer.activities.title || 'Tour Types'}</h3>
                 <div className="space-y-4">
                    {parentCategories.map(parentCat => (
                        <div key={parentCat.id}>
                            <h4 className="font-semibold text-white mb-2">{parentCat.name?.[lang] || parentCat.name?.['en']}</h4>
                            <ul className="space-y-2 pl-2">
                                {(childCategoriesByParentId[parentCat.id] || []).map(childCat => (
                                    <li key={childCat.id}>
                                        <Link href={`/${lang}/tours?category=${childCat.slug?.[lang] || childCat.slug?.['en']}`} className="hover:text-white transition-colors">
                                            {childCat.name?.[lang] || childCat.name?.['en']}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                 </div>
            </div>

            {/* Column 4: Contact & Newsletter */}
            <div>
                 <h3 className="font-bold text-white mb-4 uppercase">{dictionary.footer.contact.title}</h3>
                 <ul className="space-y-3 mb-6">
                     {settings?.address && <li className="flex items-start gap-3"><MapPin className="h-4 w-4 mt-1 text-primary shrink-0" /><span>{settings.address}</span></li>}
                     {settings?.contactEmail && <li className="flex items-center gap-3"><Mail className="h-4 w-4 text-primary shrink-0" /><a href={`mailto:${settings.contactEmail}`} className="hover:text-white">{settings.contactEmail}</a></li>}
                     {settings?.contactPhone && <li className="flex items-center gap-3"><Phone className="h-4 w-4 text-primary shrink-0" /><a href={`tel:${settings.contactPhone}`} className="hover:text-white">{settings.contactPhone}</a></li>}
                 </ul>
                 <h3 className="font-bold text-white mb-4 uppercase">{dictionary.footer.newsletter.title}</h3>
                 <p className="mb-4">{dictionary.footer.newsletter.description}</p>
                 <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="flex space-x-2">
                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem className="flex-grow">
                            <FormControl>
                              <Input type="email" placeholder={dictionary.footer.newsletter.placeholder} className="bg-white/10 border-white/20 placeholder:text-zinc-400" {...field} />
                            </FormControl>
                            <FormMessage className="text-red-400 text-xs mt-1" />
                          </FormItem>
                        )}
                      />
                      <Button type="submit" variant="secondary" size="icon" disabled={isPending}>
                          <Send className="h-4 w-4" />
                      </Button>
                  </form>
                 </Form>
            </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container mx-auto py-4 px-4 flex flex-col sm:flex-row justify-between items-center text-center sm:text-left text-xs">
            <p>&copy; {new Date().getFullYear()} {siteName}. {dictionary.footer.rights}.</p>
            <p className="mt-2 sm:mt-0">Designed & powered by <a href="https://hawasdesign.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-white">Hawas Design</a>.</p>
        </div>
      </div>
    </footer>
  );
};
