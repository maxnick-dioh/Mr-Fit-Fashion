"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

const slides = [
  { src: "/images/image2.jpg", alt: "Bespoke tailored suit with a refined luxury finish" },
  { src: "/images/image3.jpg", alt: "African traditional fashion with contemporary tailoring" },
  { src: "/images/image4.jpg", alt: "Elegant men's formal suit for a special occasion" },
  { src: "/images/image9.jpg", alt: "Luxury formalwear styled with timeless detail" },
  { src: "/images/image13.jpg", alt: "Premium men's fashion in a sophisticated look" },
];

export default function HeroSlideshow() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);

  const showSlide = useCallback((index: number) => {
    setActiveIndex((index + slides.length) % slides.length);
  }, []);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(preference.matches);
    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (isHovered || reducedMotion) return;
    const intervalId = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, 5000);
    return () => window.clearInterval(intervalId);
  }, [isHovered, reducedMotion]);

  return (
    <div
      className="hero-image hero-slideshow"
      role="region"
      aria-roledescription="carousel"
      aria-label="Louiso Fits fashion collection"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={(event) => setTouchStart(event.touches[0]?.clientX ?? null)}
      onTouchEnd={(event) => {
        if (touchStart === null) return;
        const endX = event.changedTouches[0]?.clientX;
        if (endX === undefined) return;
        const distance = endX - touchStart;
        if (distance > 45) showSlide(activeIndex - 1);
        if (distance < -45) showSlide(activeIndex + 1);
        setTouchStart(null);
      }}
    >
      {slides.map((slide, index) => (
        <Image
          key={slide.src}
          className={`hero-slide${index === activeIndex ? " is-active" : ""}`}
          src={slide.src}
          alt={index === activeIndex ? slide.alt : ""}
          fill
          sizes="(max-width: 700px) 100vw, 45vw"
          unoptimized
          priority={index === 0}
          aria-hidden={index !== activeIndex}
        />
      ))}

      <div className="image-caption">
        <span>THE ART OF</span>
        <strong>PERSONAL STYLE</strong>
      </div>

      <button className="hero-slide-arrow hero-slide-previous" type="button" aria-label="Previous image" onClick={() => showSlide(activeIndex - 1)}>
        <span aria-hidden="true">‹</span>
      </button>
      <button className="hero-slide-arrow hero-slide-next" type="button" aria-label="Next image" onClick={() => showSlide(activeIndex + 1)}>
        <span aria-hidden="true">›</span>
      </button>

      <div className="hero-slide-dots" role="group" aria-label="Choose a fashion image">
        {slides.map((slide, index) => (
          <button
            key={slide.src}
            type="button"
            className={index === activeIndex ? "is-active" : ""}
            aria-label={`Show image ${index + 1} of ${slides.length}`}
            aria-current={index === activeIndex ? "true" : undefined}
            onClick={() => showSlide(index)}
          />
        ))}
      </div>
    </div>
  );
}
