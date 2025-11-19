
import { SiteSettings } from "@/lib/definitions";
import { Facebook, Instagram, Twitter, Youtube, Mail, Phone, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export const Footer = ({ dictionary, settings }: { dictionary: any, settings: SiteSettings | null }) => {
  const siteName = settings?.siteName || "Egitto Cultura Travel";
  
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

  return (
    <footer style={footerStyle} className="text-sm">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Column 1: Logo & Info */}
            <div className="space-y-4">
                <Link href="/" className="inline-block">
                     <Image src="https://egittoculturatravel.com/wp-content/uploads/2025/03/Logo-WIDE-White-1024x357.png" alt={`${siteName} Logo`} width={180} height={63} />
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
                    <li><Link href="/" className="hover:text-white transition-colors">{dictionary.navigation.home}</Link></li>
                    <li><Link href="/tours" className="hover:text-white transition-colors">{dictionary.navigation.tours}</Link></li>
                    <li><Link href="/about" className="hover:text-white transition-colors">{dictionary.navigation.about}</Link></li>
                    <li><Link href="/contact" className="hover:text-white transition-colors">{dictionary.navigation.contact}</Link></li>
                </ul>
            </div>

            {/* Column 3: Activities */}
             <div>
                <h3 className="font-bold text-white mb-4 uppercase">{dictionary.footer.activities.title}</h3>
                <ul className="space-y-2">
                    <li><a href="#" className="hover:text-white transition-colors">{dictionary.footer.activities.desert_safari}</a></li>
                    <li><a href="#" className="hover:text-white transition-colors">{dictionary.footer.activities.nile_cruise}</a></li>
                    <li><a href="#" className="hover:text-white transition-colors">{dictionary.footer.activities.historical_tours}</a></li>
                    <li><a href="#" className="hover:text-white transition-colors">{dictionary.footer.activities.cultural_experiences}</a></li>
                </ul>
            </div>

             {/* Column 4: Contact */}
            <div>
                 <h3 className="font-bold text-white mb-4 uppercase">{dictionary.footer.contact.title}</h3>
                 <ul className="space-y-3">
                     {settings?.address && <li className="flex items-start gap-3"><MapPin className="h-4 w-4 mt-1 text-primary shrink-0" /><span>{settings.address}</span></li>}
                     {settings?.contactEmail && <li className="flex items-center gap-3"><Mail className="h-4 w-4 text-primary shrink-0" /><a href={`mailto:${settings.contactEmail}`} className="hover:text-white">{settings.contactEmail}</a></li>}
                     {settings?.contactPhone && <li className="flex items-center gap-3"><Phone className="h-4 w-4 text-primary shrink-0" /><a href={`tel:${settings.contactPhone}`} className="hover:text-white">{settings.contactPhone}</a></li>}
                 </ul>
            </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container mx-auto py-4 text-center text-xs">
            <p>&copy; {new Date().getFullYear()} {siteName}. {dictionary.footer.rights}.</p>
        </div>
      </div>
    </footer>
  );
};
