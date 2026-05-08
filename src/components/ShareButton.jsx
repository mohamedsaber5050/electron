'use client'
import { useState } from 'react'
import { GrShareOption } from 'react-icons/gr'
import ShareModal from './ShareModal'
import { useEffect } from 'react'

export default function ShareButton({ productSlug }) {
    const [isShareOpen, setShareOpen] = useState(false)
    const [shareUrl, setShareUrl] = useState('')

    useEffect(() => {
        const currentOrigin = window.location.origin;
        setShareUrl(`${currentOrigin}/product/${productSlug}`);
    }, [productSlug]);
    return (
        <>
            <button
                onClick={() => setShareOpen(true)}
                // className="w-12 flex items-center justify-center border border-primary-500 text-primary-500 rounded-md hover:bg-primary-50 transition-colors"
                className="p-2 text-light-500 hover:text-primary-500 transition-colors"
                aria-label="مشاركة المنتج"
            >
                <GrShareOption className="w-6 h-6" />
            </button>

            <ShareModal
                isOpen={isShareOpen}
                onClose={() => setShareOpen(false)}
                shareUrl={shareUrl}
            />
        </>
    )
}
