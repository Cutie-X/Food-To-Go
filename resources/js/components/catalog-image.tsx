import { useState } from 'react';

type Props = {
    alt: string;
    className: string;
    fallbackSrc: string;
    loading?: 'eager' | 'lazy';
    src: string | null;
};

export default function CatalogImage({
    alt,
    className,
    fallbackSrc,
    loading,
    src,
}: Props) {
    const source = src ?? fallbackSrc;
    const [failedSource, setFailedSource] = useState<string | null>(null);
    const imageSource = failedSource === source ? fallbackSrc : source;

    return (
        <img
            src={imageSource}
            alt={alt}
            loading={loading}
            className={className}
            onError={() => {
                if (imageSource !== fallbackSrc) {
                    setFailedSource(imageSource);
                }
            }}
        />
    );
}
