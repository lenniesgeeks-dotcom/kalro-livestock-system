import { Mail, Phone, MapPin, Globe, Facebook, Twitter, Linkedin } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-stone-900 text-white mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* About Section */}
          <div>
            <h3 className="font-medium mb-4">KALRO Naivasha</h3>
            <p className="text-stone-400 text-sm mb-4">
              Kenya Agricultural and Livestock Research Organization - Dairy Research Institute
            </p>
            <div className="flex gap-3">
              <a href="#" className="text-stone-400 hover:text-white transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="text-stone-400 hover:text-white transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="text-stone-400 hover:text-white transition-colors">
                <Linkedin className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-medium mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#" className="text-stone-400 hover:text-white transition-colors">
                  Animal Registry
                </a>
              </li>
              <li>
                <a href="#" className="text-stone-400 hover:text-white transition-colors">
                  Health Management
                </a>
              </li>
              <li>
                <a href="#" className="text-stone-400 hover:text-white transition-colors">
                  Reports & Analytics
                </a>
              </li>
              <li>
                <a href="#" className="text-stone-400 hover:text-white transition-colors">
                  Data Import/Export
                </a>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-medium mb-4">Support</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#" className="text-stone-400 hover:text-white transition-colors">
                  User Guide
                </a>
              </li>
              <li>
                <a href="#" className="text-stone-400 hover:text-white transition-colors">
                  FAQs
                </a>
              </li>
              <li>
                <a href="#" className="text-stone-400 hover:text-white transition-colors">
                  Training Materials
                </a>
              </li>
              <li>
                <a href="#" className="text-stone-400 hover:text-white transition-colors">
                  Contact Support
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-medium mb-4">Contact Us</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2 text-stone-400">
                <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <span>P.O. Box 25 - 20117, Naivasha, Kenya</span>
              </li>
              <li className="flex items-center gap-2 text-stone-400">
                <Phone className="h-4 w-4 flex-shrink-0" />
                <span>+254 (0)50 2021128</span>
              </li>
              <li className="flex items-center gap-2 text-stone-400">
                <Mail className="h-4 w-4 flex-shrink-0" />
                <span>director.dri@kalro.org</span>
              </li>
              <li className="flex items-center gap-2 text-stone-400">
                <Globe className="h-4 w-4 flex-shrink-0" />
                <a href="https://www.kalro.org" className="hover:text-white transition-colors">
                  www.kalro.org
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-stone-800 mt-8 pt-6 space-y-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-sm text-stone-400">
              <p className="mb-1">KALRO DRI LMS Platform</p>
              <p className="flex items-center gap-2">
                <Mail className="h-3 w-3" />
                Support: <a href="mailto:support@kalrodri.org" className="hover:text-white transition-colors">support@kalrodri.org</a>
              </p>
            </div>
            <div className="flex gap-4 text-sm">
              <a href="#" className="text-stone-400 hover:text-white transition-colors">
                Privacy Policy
              </a>
              <span className="text-stone-700">|</span>
              <a href="#" className="text-stone-400 hover:text-white transition-colors">
                Terms of Use
              </a>
              <span className="text-stone-700">|</span>
              <a href="#" className="text-stone-400 hover:text-white transition-colors">
                Data Protection
              </a>
            </div>
          </div>
          <div className="border-t border-stone-800 pt-4 flex flex-col md:flex-row justify-between items-center gap-2 text-xs text-stone-500">
            <p>© {currentYear} KALRO. All rights reserved. | Livestock Management System v2.0</p>
            <p>Developed by <a href="https://studbrand.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Studbrand.com</a></p>
          </div>
        </div>
      </div>
    </footer>
  );
}
