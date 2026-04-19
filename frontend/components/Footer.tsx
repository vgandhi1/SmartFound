import Link from "next/link";
import { Factory, Github, Twitter, Linkedin } from "lucide-react";

const LINKS = {
  Platform: [
    { href: "/jobs", label: "Browse Jobs" },
    { href: "/companies", label: "Companies" },
    { href: "/post-job", label: "Post a Job" },
  ],
  Categories: [
    { href: "/jobs?category=IIoT", label: "IIoT" },
    { href: "/jobs?category=Digital+Twin", label: "Digital Twin" },
    { href: "/jobs?category=MES", label: "MES" },
    { href: "/jobs?category=SCADA+to+Cloud", label: "SCADA to Cloud" },
    { href: "/jobs?category=Smart+Factory", label: "Smart Factory" },
  ],
  Company: [
    { href: "/about", label: "About" },
    { href: "/blog", label: "Blog" },
    { href: "/privacy", label: "Privacy" },
    { href: "/terms", label: "Terms" },
  ],
};

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 bg-brand-600 rounded-lg flex items-center justify-center">
                <Factory size={16} className="text-white" />
              </div>
              <span className="font-bold text-white">
                Smart<span className="text-blue-400">Found</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed mb-4">
              The job board for software engineers who build physical things.
              Industry 4.0, IIoT, and Smart Factory roles.
            </p>
            <div className="flex gap-3">
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                <Github size={18} className="hover:text-white transition-colors" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="Twitter">
                <Twitter size={18} className="hover:text-white transition-colors" />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                <Linkedin size={18} className="hover:text-white transition-colors" />
              </a>
            </div>
          </div>

          {Object.entries(LINKS).map(([section, links]) => (
            <div key={section}>
              <h4 className="text-white font-semibold text-sm mb-3">{section}</h4>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-800 pt-6 flex flex-col md:flex-row justify-between items-center gap-3 text-xs">
          <p>© {new Date().getFullYear()} SmartFound. All rights reserved.</p>
          <p>Built for the engineers powering Industry 4.0</p>
        </div>
      </div>
    </footer>
  );
}
