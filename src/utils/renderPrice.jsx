import React from 'react';

/**
 * دالة مساعدة لعرض السعر مع أيقونة العملة
 * @param {number} price - السعر المراد عرضه
 * @param {string} [size='base'] - حجم الأيقونة (sm, base, md, lg)
 * @returns {JSX.Element} عنصر JSX مع السعر والأيقونة
 */
export const renderPrice = (price, size = 'base') => {
    // تحديد حجم الأيقونة
    const iconSize = {
        sm: 'w-6 h-6',
        base: 'w-7 h-7',
        md: 'w-8 h-8',
        lg: 'w-9 h-9'
    }[size] || 'w-6 h-6';

    return (
        <span className="flex items-center gap-1">
            {price?.toFixed(2)}
            <span>
                EGP
            </span>
        </span>
    );
};