"use client";

import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { Menu, X, Search, Megaphone, MapPin, User, Rocket, Sparkles } from "lucide-react";
import Link from "next/link";
import Logo013 from "./Logo013";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollDirection, setScrollDirection] = useState<"up" | "down">("up");
  const lastScrollY = useRef(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Refs para otimização de performance - devem estar no nível superior
  const isScrolledRef = useRef(false);
  const scrollDirectionRef = useRef<"up" | "down">("up");

  useLayoutEffect(() => {
    setIsMobileMenuOpen(false);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    
    let ticking = false;
    let lastUpdate = 0;
    const throttleMs = 16; // ~60fps
    
    const handleScroll = () => {
      const now = performance.now();
      
      if (!ticking && (now - lastUpdate) >= throttleMs) {
        window.requestAnimationFrame(() => {
          const currentScrollY = window.scrollY;
          
          // Atualizar apenas se mudou significativamente
          const scrolled = currentScrollY > 10;
          if (scrolled !== isScrolledRef.current) {
            isScrolledRef.current = scrolled;
            setIsScrolled(scrolled);
          }
          
          // Atualizar direção apenas se mudou
          if (currentScrollY > lastScrollY.current + 5 && currentScrollY > 100) {
            if (scrollDirectionRef.current !== "down") {
              scrollDirectionRef.current = "down";
              setScrollDirection("down");
            }
          } else if (currentScrollY < lastScrollY.current - 5) {
            if (scrollDirectionRef.current !== "up") {
              scrollDirectionRef.current = "up";
              setScrollDirection("up");
            }
          }
          
          lastScrollY.current = currentScrollY;
          lastUpdate = now;
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    
    // Adicionar classe durante scroll para otimizar CSS
    const handleScrollStart = () => {
      document.documentElement.classList.add('scrolling');
    };
    const handleScrollEnd = () => {
      document.documentElement.classList.remove('scrolling');
    };
    
    let scrollTimeout: ReturnType<typeof setTimeout>;
    const scrollEndHandler = () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(handleScrollEnd, 150);
    };
    
    window.addEventListener("scroll", handleScrollStart, { passive: true });
    window.addEventListener("scroll", scrollEndHandler, { passive: true });
    
    return () => {
      clearTimeout(scrollTimeout);
      if (typeof window !== "undefined") {
        window.removeEventListener("scroll", handleScroll);
        window.removeEventListener("scroll", handleScrollStart);
        window.removeEventListener("scroll", scrollEndHandler);
      }
    };
  }, []);

  // Links principais de navegação
  const navLinks = [
    { href: "/imoveis", label: "Buscar Imóveis", icon: Search, cta: false as const },
    { href: "/anunciar", label: "Anunciar", icon: Megaphone, cta: false as const },
    { href: "/descubra013", label: "Descubra 013", icon: MapPin, cta: false as const },
    { href: "/busca-personalizada", label: "Busca personalizada", icon: Sparkles, cta: true as const },
  ];

  // Link de login separado
  const loginLink = { href: "/auth/login", label: "Entrar", icon: User };
  const LoginIcon = loginLink.icon;

  return (
    <>
      <motion.nav
        role="navigation"
        aria-label="Menu principal"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0, 0, 0.58, 1] }}
        className="sticky top-0 w-full z-50"
        style={{ 
          position: 'sticky',
          top: 0,
          zIndex: 50,
          overflow: 'visible',
          overflowX: 'visible',
          overflowY: 'visible',
          transform: 'translateZ(0)',
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
          contain: 'none',
          isolation: 'auto',
        }}
      >
        {/* Efeito de fumaça elegante - otimizado para scroll ultra fluido */}
        <div 
          className="absolute inset-0 backdrop-blur-sm bg-gradient-to-b from-[#001F33]/45 via-[#001F33]/20 to-transparent"
          style={{
            WebkitBackdropFilter: 'blur(5px)',
            backdropFilter: 'blur(5px)',
            transform: 'translateZ(0)',
            contain: 'strict',
            isolation: 'isolate',
            pointerEvents: 'none',
          }}
        />
        {/* Overlay sutil - otimizado */}
        <div 
          className="absolute inset-0 bg-gradient-to-b from-white/5 via-transparent to-transparent pointer-events-none"
          style={{
            transform: 'translateZ(0)',
            contain: 'strict',
          }}
        />
        <div 
          className={`relative w-full shadow-sm border-b ${
            scrollDirection === "down" && isScrolled 
              ? "border-gray-200/60 dark:border-gray-700/50 shadow-lg" 
              : "border-gray-200/50 dark:border-gray-700/40"
          } ${isScrolled ? 'scrolled' : ''}`}
          style={{
            backgroundColor: isScrolled ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.02)',
            overflow: 'visible',
            overflowX: 'visible',
            overflowY: 'visible',
            transform: 'translateZ(0)',
            contain: 'none',
            transition: 'background-color 0.1s linear, border-color 0.1s linear, box-shadow 0.1s linear',
          }}
        >
          <div className="max-w-7xl mx-auto px-6 md:px-10 relative z-10" style={{ overflow: 'visible', overflowX: 'visible', overflowY: 'visible' }}>
            <div className="flex items-center justify-between gap-6 h-20 min-w-0" style={{ overflow: 'visible', overflowX: 'visible', overflowY: 'visible' }}>
              {/* Logo */}
              <div className="shrink-0 min-w-0">
                <Logo013 />
              </div>

              {/* Desktop Menu — mais à direita (respiro do logo) e itens com espaçamento mais confortável */}
              <div
                className="hidden lg:flex items-center justify-end gap-1.5 min-w-0 shrink-0 pl-6 md:pl-10"
                style={{ overflow: 'visible', overflowX: 'visible', overflowY: 'visible', position: 'relative' }}
              >
                {/* Links principais com ícones */}
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  return (
                    <div key={link.href} className="relative">
                      <Link
                        href={link.href}
                        aria-label={link.label}
                        className={
                          link.cta
                            ? "group relative px-3.5 py-2 rounded-lg text-base font-semibold text-primary dark:text-accent-300 border border-accent-500/50 bg-accent-500/10 dark:bg-accent-500/15 hover:bg-accent-500/20 dark:hover:bg-accent-500/25 transition-all duration-300 shadow-sm"
                            : "group relative px-3.5 py-2 rounded-lg text-base font-medium text-gray-900 dark:text-white hover:text-accent transition-all duration-300 hover:bg-gray-50 dark:hover:bg-white/5"
                        }
                      >
                        <span className="flex items-center gap-2">
                          <Icon 
                            className="w-4 h-4 text-gray-700 dark:text-gray-300 transition-all duration-300 group-hover:scale-110 group-hover:text-accent-500 flex-shrink-0" 
                            style={{ 
                              display: 'inline-block',
                              flexShrink: 0,
                              marginRight: '8px',
                              minWidth: '16px',
                              width: '16px',
                              height: '16px',
                            }}
                          />
                          <span className="leading-none">{link.label}</span>
                        </span>
                        {!link.cta && (
                          <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-accent-500 transition-all duration-300 group-hover:w-full" />
                        )}
                      </Link>
                    </div>
                  );
                })}

                {/* Divisor visual */}
                <div className="h-6 w-px bg-gray-300 dark:bg-gray-600 mx-2" />

                {/* CTA Button Premium */}
                <Link
                  href="/anunciar"
                  aria-label="Anunciar imóvel agora"
                  className="group relative ml-3 px-5 py-2.5 flex items-center justify-center text-white font-bold text-base rounded-lg bg-gradient-to-r from-accent-500/80 to-accent-600/80 hover:from-[#D9B98E]/60 hover:to-[#E1C7A0]/80 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-accent-500 focus:ring-offset-2 dark:focus:ring-offset-neutral013dark overflow-hidden shadow-md hover:shadow-lg"
                  style={{ 
                    fontWeight: 700, 
                    textShadow: 'none',
                    height: 'fit-content',
                    alignSelf: 'center',
                  }}
                >
                  {/* Efeito de brilho sutil ao hover */}
                  <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                  <span className="relative flex items-center justify-center gap-2 z-10">
                    <Rocket className="w-4 h-4 transition-transform duration-300 group-hover:rotate-12" />
                    <span>Anunciar Agora</span>
                  </span>
                </Link>

                {/* Link de Login — última posição */}
                <Link
                  href={loginLink.href}
                  aria-label={loginLink.label}
                  className="group relative ml-3 px-4 py-2 rounded-lg text-base font-medium text-gray-900 dark:text-white hover:text-accent transition-all duration-300 hover:bg-gray-50 dark:hover:bg-white/5"
                >
                  <span className="flex items-center gap-2">
                    <LoginIcon 
                      className="w-4 h-4 text-gray-700 dark:text-gray-300 transition-all duration-300 group-hover:scale-110 group-hover:text-accent-500 flex-shrink-0" 
                      style={{ 
                        display: 'inline-block',
                        flexShrink: 0,
                        marginRight: '8px',
                        minWidth: '16px',
                        width: '16px',
                        height: '16px',
                      }}
                    />
                    <span className="leading-none">{loginLink.label}</span>
                  </span>
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-accent-500 transition-all duration-300 group-hover:w-full" />
                </Link>
              </div>

              {/* Mobile menu button */}
              <div className="lg:hidden flex items-center gap-3">
                <button
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  aria-label={isMobileMenuOpen ? "Fechar menu" : "Abrir menu"}
                  aria-expanded={isMobileMenuOpen}
                  className="p-2 rounded-md text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-accent-500 focus:ring-offset-2"
                >
                  {isMobileMenuOpen ? (
                    <X className="navbar-icon w-6 h-6" />
                  ) : (
                    <Menu className="navbar-icon w-6 h-6" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Mobile menu — fundo escuro sólido, contraste alto; backdrop só abaixo da navbar (z &lt; nav) */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              key="nav-mobile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed top-20 left-0 right-0 bottom-0 z-[48] bg-black/55 backdrop-blur-[2px] lg:hidden"
              aria-hidden
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <motion.div
              key="nav-mobile-panel"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22, ease: [0.25, 0.1, 0.25, 1] }}
              className="fixed top-20 left-0 right-0 z-[49] max-h-[min(calc(100dvh-5rem),calc(100vh-5rem))] overflow-y-auto overscroll-contain border-b border-white/15 bg-[#0a1f33] shadow-[0_24px_48px_rgba(0,0,0,0.45)] lg:hidden"
              style={{ WebkitOverflowScrolling: "touch" }}
              role="menu"
              aria-label="Menu mobile"
            >
              <div className="px-3 py-3 pb-6 sm:px-4">
                <ul className="flex flex-col gap-1">
                  {navLinks.map((link, index) => {
                    const Icon = link.icon;
                    const isDescubra013 = link.href === "/descubra013";
                    return (
                      <motion.li
                        key={link.href}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.04, duration: 0.22 }}
                      >
                        <Link
                          href={link.href}
                          onClick={() => setIsMobileMenuOpen(false)}
                          aria-label={link.label}
                          aria-describedby={isDescubra013 ? "descubra-hint-mobile" : undefined}
                          role="menuitem"
                          className={
                            link.cta
                              ? "flex w-full items-center gap-3 rounded-xl border border-[#c9a76a]/45 bg-[#c9a76a]/12 px-3.5 py-3.5 text-base font-semibold text-[#f5e6d3] shadow-inner shadow-black/20 transition-colors hover:bg-[#c9a76a]/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d9b98e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a1f33]"
                              : "flex w-full items-center gap-3 rounded-xl px-3.5 py-3.5 text-base font-medium text-white transition-colors hover:bg-white/[0.08] active:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d9b98e]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a1f33]"
                          }
                        >
                          <Icon
                            className={`h-5 w-5 shrink-0 ${
                              link.cta ? "text-[#e8d4b5]" : "text-[#c9a76a]"
                            }`}
                            aria-hidden
                          />
                          <span className="min-w-0 flex-1 text-left leading-snug">{link.label}</span>
                        </Link>
                        {isDescubra013 && (
                          <p
                            id="descubra-hint-mobile"
                            className="mt-0.5 mb-1 pl-[2.75rem] pr-2 text-xs leading-relaxed text-white/55"
                          >
                            Histórias e tendências do litoral.
                          </p>
                        )}
                      </motion.li>
                    );
                  })}
                </ul>

                <div className="my-3 h-px bg-white/10" />

                <div className="flex flex-col gap-2">
                  <Link
                    href="/anunciar"
                    onClick={() => setIsMobileMenuOpen(false)}
                    aria-label="Anunciar imóvel agora"
                    role="menuitem"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#b8955a] to-[#9a7b48] px-4 py-3.5 text-[15px] font-bold text-[#0a1929] shadow-lg transition hover:brightness-105 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d9b98e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a1f33]"
                  >
                    <Rocket className="h-5 w-5 shrink-0" aria-hidden />
                    <span>Anunciar agora</span>
                  </Link>

                  <Link
                    href={loginLink.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    aria-label={loginLink.label}
                    role="menuitem"
                    className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3.5 text-base font-medium text-white transition-colors hover:bg-white/[0.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d9b98e]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a1f33]"
                  >
                    <LoginIcon className="h-5 w-5 shrink-0 text-[#c9a76a]" aria-hidden />
                    <span className="leading-snug">{loginLink.label}</span>
                  </Link>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </>
  );
}
