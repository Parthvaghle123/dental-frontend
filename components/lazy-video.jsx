"use client";

import { useEffect, useRef } from "react";

export default function LazyVideo({ src, className }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Dropping src aborts the download; pausing alone keeps using bandwidth
    const unload = () => {
      if (!video.hasAttribute("src")) return;
      video.pause();
      video.removeAttribute("src");
      video.load();
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.src = src;
          video.play().catch(() => {});
        } else {
          unload();
        }
      },
      { rootMargin: "100px" }
    );
    observer.observe(video);

    return () => {
      observer.disconnect();
      unload();
    };
  }, [src]);

  return <video ref={videoRef} className={className} preload="none" loop muted playsInline />;
}
