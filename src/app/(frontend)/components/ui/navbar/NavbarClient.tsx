'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { NavigationData } from '@/types/navigation';
import { NavLink } from './NavLink';

interface NavbarClientProps {
  data: NavigationData;
}

export function NavbarClient({ data }: NavbarClientProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Close menu on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 px-6 py-6 md:px-6 md:py-8 mix-blend-difference text-white">
        <nav
          aria-label="Main Navigation"
          className="mx-auto flex max-w-7xl items-center justify-between"
        >
          {/* Brand / Logo */}
          <Link
            href={data.brand.href}
            onClick={() => setIsOpen(false)}
            className="z-50 text-sm font-medium uppercase tracking-[0.2em] transition-opacity duration-300 hover:opacity-60"
          >
            {data.brand.name}
          </Link>

          {/* Desktop Center Links */}
          <ul className="hidden md:flex items-center gap-10">
            {data.links.map((link) => (
              <li key={link.id}>
                <NavLink href={link.href} label={link.label} />
              </li>
            ))}
          </ul>

          {/* Desktop Right CTA with Arrow Micro-Interaction */}
          <div className="hidden md:block">
            <Link
              href={data.cta.href}
              className="group inline-flex items-center gap-2 text-sm font-medium tracking-tight"
            >
              <span className="relative">
                {data.cta.label}
                {/* Micro-underline expanding from left */}
                <span className="absolute -bottom-0.5 left-0 h-[1px] w-0 bg-current transition-all duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:w-full" />
              </span>

              {/* Diagonal-to-right kinetic arrow */}
              <span className="relative inline-flex h-4 w-4 items-center justify-center overflow-hidden">
                <svg
                  className="h-3.5 w-3.5 transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:translate-x-5 group-hover:-translate-y-5"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path d="M3.5 12.5L12.5 3.5M12.5 3.5H5.5M12.5 3.5V10.5" />
                </svg>
                <svg
                  aria-hidden="true"
                  className="absolute h-3.5 w-3.5 -translate-x-5 translate-y-5 transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:translate-x-0 group-hover:translate-y-0"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path d="M3.5 12.5L12.5 3.5M12.5 3.5H5.5M12.5 3.5V10.5" />
                </svg>
              </span>
            </Link>
          </div>

          {/* Minimalist Two-Line Hamburger Button (Mobile) */}
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
            className="relative z-50 flex h-8 w-8 flex-col items-end justify-center gap-1.5 md:hidden focus:outline-none"
          >
            <span
              className={`h-[1.5px] bg-current transition-all duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] ${
                isOpen ? 'w-6 translate-y-[3.75px] rotate-45' : 'w-6'
              }`}
            />
            <span
              className={`h-[1.5px] bg-current transition-all duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] ${
                isOpen ? 'w-6 -translate-y-[3.75px] -rotate-45' : 'w-4'
              }`}
            />
          </button>
        </nav>
      </header>

      {/* Fullscreen Minimal Mobile Overlay */}
      <div
        className={`fixed inset-0 z-40 flex flex-col justify-between bg-neutral-950 px-6 pb-12 pt-32 text-white transition-all duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] md:hidden ${
          isOpen
            ? 'pointer-events-auto opacity-100 [clip-path:inset(0%_0%_0%_0%)]'
            : 'pointer-events-none opacity-0 [clip-path:inset(0%_0%_100%_0%)]'
        }`}
      >
        <ul className="flex flex-col gap-6">
          {data.links.map((link, index) => (
            <li
              key={link.id}
              style={{ transitionDelay: isOpen ? `${150 + index * 60}ms` : '0ms' }}
              className={`transition-all duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] ${
                isOpen ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
              }`}
            >
              <Link
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="text-4xl font-light tracking-tight transition-opacity hover:opacity-50"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Mobile CTA */}
        <div
          style={{ transitionDelay: isOpen ? '380ms' : '0ms' }}
          className={`transition-all duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] ${
            isOpen ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
          }`}
        >
          <Link
            href={data.cta.href}
            onClick={() => setIsOpen(false)}
            className="group inline-flex items-center gap-3 text-xl font-normal tracking-tight"
          >
            <span>{data.cta.label}</span>
            <svg
              className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M3.5 12.5L12.5 3.5M12.5 3.5H5.5M12.5 3.5V10.5" />
            </svg>
          </Link>
        </div>
      </div>
    </>
  );
}