import { cn } from '@/lib/cn';

interface LogoMarkProps {
    compact?: boolean;
    className?: string;
}

/**
 * Logo resmi Avicenna Leadership School dengan kombinasi warna kuning, merah, dan biru.
 */
export function AvicennaLogoMark({ compact = false, className }: LogoMarkProps) {
    return (
        <div className={cn('inline-flex flex-col items-center select-none', className)}>
            <svg
                viewBox="0 0 120 104"
                className={cn(compact ? 'w-11 h-10' : 'w-16 h-14 sm:w-[76px] sm:h-[66px]')}
                fill="none"
                aria-hidden="true"
            >
                {/* Hexagon kiri (Kuning) */}
                <path
                    d="M60 6 L22 6 L4 52 L22 98 L60 98"
                    stroke="#EAB308"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                {/* Hexagon kanan (Biru) */}
                <path
                    d="M60 6 L98 6 L116 52 L98 98 L60 98"
                    stroke="#3B82F6"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                {/* Batang pertumbuhan kombinasi Kuning, Merah, Biru */}
                <rect x="27" y="64" width="13" height="22" rx="2" fill="#F59E0B" />
                <rect x="44" y="51" width="13" height="35" rx="2" fill="#E11D48" />
                <rect x="61" y="38" width="13" height="48" rx="2" fill="#2563EB" />
                <rect x="78" y="25" width="13" height="61" rx="2" fill="#FBBF24" />
            </svg>

            {!compact && (
                <div className="text-center -mt-0.5 leading-none">
                    <span className="block text-[11px] sm:text-xs font-semibold tracking-[0.16em] text-slate-600 dark:text-slate-200">
                        AVICENNA
                    </span>
                    <span className="block text-[7px] sm:text-[7.5px] font-medium tracking-[0.14em] text-slate-500 dark:text-slate-400 mt-0.5">
                        LEADERSHIP SCHOOL
                    </span>
                </div>
            )}
        </div>
    );
}

/**
 * Lencana kompas Leader in Me pada sisi kanan header.
 */
export function LeaderInMeSeal({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 120 120"
            className={cn('w-16 h-16 sm:w-[76px] sm:h-[76px] shrink-0', className)}
            aria-label="Leader in Me Leadership School"
        >
            <defs>
                <radialGradient id="limSealGold" cx="45%" cy="35%" r="65%">
                    <stop offset="0%" stopColor="#FDE68A" />
                    <stop offset="55%" stopColor="#B4831D" />
                    <stop offset="100%" stopColor="#78520B" />
                </radialGradient>
                <path id="limTopArc" d="M 22,60 A 38,38 0 1,1 98,60" />
                <path id="limBottomArc" d="M 18,64 A 42,42 0 0,0 102,64" />
            </defs>

            <circle cx="60" cy="60" r="56" fill="url(#limSealGold)" stroke="#CA8A04" strokeWidth="2" />
            <circle cx="60" cy="60" r="50" fill="none" stroke="#FEF3C7" strokeWidth="1.2" opacity="0.8" />
            <circle cx="60" cy="60" r="32" fill="#78520B" stroke="#FDE68A" strokeWidth="1" />

            {/* Bintang kompas */}
            <polygon points="60,33 65,55 87,60 65,65 60,87 55,65 33,60 55,55" fill="#FEF3C7" />
            <polygon points="60,41 63,57 79,60 63,63 60,79 57,63 41,60 57,57" fill="#D97706" opacity="0.45" />
            <circle cx="60" cy="60" r="4" fill="#FFFBEB" />

            <text fill="#FFFBEB" fontSize="9.5" fontWeight="700" letterSpacing="1.4">
                <textPath href="#limTopArc" startOffset="50%" textAnchor="middle">
                    LEADER IN ME
                </textPath>
            </text>
            <text fill="#FFFBEB" fontSize="8" fontWeight="700" letterSpacing="1.2">
                <textPath href="#limBottomArc" startOffset="50%" textAnchor="middle">
                    LEADERSHIP SCHOOL
                </textPath>
            </text>
        </svg>
    );
}

/**
 * Lencana Leader in Me & Sekolah Penggerak di bawah logo Leadership School dan di sticky navbar.
 */
export function NavbarPartnerBadges({
    compact = false,
    className,
}: {
    compact?: boolean;
    className?: string;
}) {
    return (
        <div className={cn('inline-flex items-center gap-2.5 shrink-0 select-none', className)}>
            <div
                className={cn(
                    'inline-flex items-baseline font-extrabold tracking-tight',
                    compact ? 'text-sm' : 'text-base'
                )}
            >
                <span className="text-rose-600 dark:text-rose-400">Leader</span>
                <span className="text-sky-500 dark:text-sky-400 font-semibold mx-0.5">in</span>
                <span className="text-blue-700 dark:text-blue-400">Me</span>
                <span className="text-[9px] text-slate-400 ml-0.5">&reg;</span>
            </div>

            <div
                className={cn(
                    'inline-flex items-center gap-1.5 rounded-md bg-sky-50 dark:bg-slate-800 border border-sky-200/80 dark:border-slate-700',
                    compact ? 'px-2 py-0.5' : 'px-2 py-1'
                )}
            >
                <svg
                    viewBox="0 0 28 24"
                    className={cn('shrink-0', compact ? 'w-4 h-3.5' : 'w-5 h-4')}
                    aria-hidden="true"
                >
                    <rect x="3" y="10" width="22" height="11" rx="1.5" fill="#2563EB" />
                    <path d="M1 11 L14 3 L27 11 Z" fill="#E11D48" />
                    <circle cx="22" cy="5" r="2.5" fill="#FBBF24" />
                    <rect x="11" y="14" width="6" height="7" fill="#FEF3C7" />
                </svg>
                <div className="leading-none">
                    <span className="block text-[8px] font-extrabold uppercase tracking-wide text-blue-700 dark:text-blue-300">
                        Sekolah
                    </span>
                    <span className="block text-[8px] font-extrabold uppercase tracking-wide text-rose-600 dark:text-rose-400">
                        Penggerak
                    </span>
                </div>
            </div>
        </div>
    );
}
