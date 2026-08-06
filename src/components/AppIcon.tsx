import type { CSSProperties } from 'react'

interface AppIconProps {
    size?: number
    className?: string
    variant?: 'default' | 'small' | 'square'
}

export default function AppIcon({ size = 28, className = '', variant = 'default' }: AppIconProps) {
    const baseStyle: CSSProperties = {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#ffffff',
        fontSize: size * 0.72,
        lineHeight: 1,
        background: 'linear-gradient(135deg,#7c3aed 0%,#2563eb 60%,#0891b2 100%)',
        boxShadow: '0 0 0 1px rgba(251,191,36,0.25), 0 10px 24px rgba(124,58,237,0.25)',
    }

    const shapeStyle: CSSProperties = variant === 'square'
        ? { ...baseStyle, width: size, height: size, borderRadius: 16 }
        : { ...baseStyle, width: size * 1.2, height: size * 1.2, borderRadius: 20 }

    return <span className={className} style={shapeStyle}>🎓</span>
}
