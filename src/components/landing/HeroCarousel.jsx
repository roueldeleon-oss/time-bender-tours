import { useState, useEffect } from 'react';

const slides = [
  'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68c03fb7afaf942571289809/1fc730d8c_sears_to_pcm_fade_caption_HQ_1080x1350.png',
  'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68c03fb7afaf942571289809/3ecdaf21f_centennial_park_fade_caption_leftplaza_1080x1350.png',
  'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68c03fb7afaf942571289809/999bf766f_ponce_to_midtownplace_fade_caption_1080x1350.png',
  'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68c03fb7afaf942571289809/5aaf982fa_carnegie_to_peachtree_fade_1080x1350_caption_fit.png',
];

export default function HeroCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % slides.length);
    }, 4000); // Change slide every 4 seconds

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative w-full max-w-sm mx-auto aspect-[4/5] rounded-3xl overflow-hidden neumorphic-card-inset">
      {slides.map((slide, index) => (
        <div
          key={index}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === currentIndex ? 'opacity-100' : 'opacity-0'}`}
        >
          <img 
            src={slide} 
            alt={`Time Bender Tours example ${index + 1}`} 
            className="w-full h-full object-contain" 
          />
        </div>
      ))}
       <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${index === currentIndex ? 'bg-white/90 scale-125' : 'bg-white/50'}`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}