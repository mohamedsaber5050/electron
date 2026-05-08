import { useEffect, useRef, useState } from "react";

const LazyImage = ({ src, alt, className, fallback }) => {
  const imgRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.1 }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={imgRef} className="w-full h-full flex items-center justify-center bg-light-50">
      {isVisible ? (
        <img
          src={src}
          alt={alt}
          className={className}
          onError={(e) => (e.target.src = fallback)}
          loading="lazy"
        />
      ) : (
        <div className="animate-pulse bg-light-200 w-full h-full rounded-md"></div> // placeholder skeleton
      )}
    </div>
  );
};

export default LazyImage;
