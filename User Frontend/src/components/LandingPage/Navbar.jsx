import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import AOS from "aos";

const navLinks = [
  { name: "Home", href: "#home" },
  { name: "Features", href: "#features" },
  { name: "About", href: "#about" },
  { name: "Mentorship", href: "#mentorship" },
  { name: "FAQ", href: "#faq" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleNavClick = (href) => {
    setIsOpen(false);

    const el = document.querySelector(href);

    if (el) {
      el.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });

      setTimeout(() => {
        AOS.refreshHard();
      }, 700);
    }
  };

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-white/90 backdrop-blur-md shadow-sm py-3"
          : "bg-white/90 backdrop-blur-md shadow-sm py-4",
      )}
    >
      <div className="container mx-auto px-4 md:px-6 flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer">
          <img src="/Icon.png" alt="Aurevia Logo" className="h-20 w-auto" />
          <img src="/Name.png" alt="Aurevia Logo" className="h-10 w-auto" />
        </div>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(link.href);
              }}
              className="text-medium font-medium hover:text-cyan-300 transition-colors"
            >
              {link.name}
            </a>
          ))}

          <div className="flex items-center gap-4 ml-2">
            <Link to="/login">
              <Button
                variant="ghost"
                className="text-medium text-white font-medium bg-cyan-400 cursor-pointer hover:bg-cyan-200 rounded-full p-6"
              >
                Log In
              </Button>
            </Link>
          </div>
        </nav>

        {/* Mobile Menu Trigger */}
        <button
          className="lg:hidden p-2 text-black"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <div className="lg:hidden absolute top-full left-0 right-0 bg-white border-b shadow-lg animate-in slide-in-from-top duration-300">
          <nav className="flex flex-col p-6 gap-4">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-lg font-medium text-black/80"
                onClick={(e) => {
                  e.preventDefault();
                  setIsOpen(false);
                  handleNavClick(link.href);
                }}
              >
                {link.name}
              </a>
            ))}

            <hr className="my-2" />

            <Link to="/login" onClick={() => setIsOpen(false)}>
              <Button variant="outline" className="w-full">
                Log In
              </Button>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
