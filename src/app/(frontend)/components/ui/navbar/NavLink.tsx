'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface NavLinkProps {
  href: string;
  label: string;
  onClick?: () => void;
  className?: string;
}

export function NavLink({ href, label, onClick, className = '' }: NavLinkProps) {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link
      href={href}
      onClick={onClick}
      className={`group relative inline-flex overflow-hidden py-1 text-sm tracking-tight transition-opacity duration-300 ${
        isActive ? 'opacity-100 font-medium' : 'opacity-70 hover:opacity-100'
      } ${className}`}
    >
      {/* Primary Text */}
      <span className="inline-block transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:-translate-y-full">
        {label}
      </span>

      {/* Duplicate Rolling Text */}
      <span
        aria-hidden="true"
        className="absolute inset-0 inline-block translate-y-full py-1 transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:translate-y-0"
      >
        {label}
      </span>

      {/* Subtle Active Dot */}
      {isActive && (
        <span className="ml-1.5 inline-block h-1 w-1 self-center rounded-full bg-current" />
      )}
    </Link>
  );
}