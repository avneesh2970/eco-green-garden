import React, { useState } from 'react';
import { FaWhatsapp } from "react-icons/fa";


/**
 * Floating WhatsApp Button Component with direct click-to-chat link
 * Phone Number: +91 97605 00048 (919760500048)
 */
const WhatsAppButton = () => {
  const [isHovered, setIsHovered] = useState(false);
  const phoneNumber = '919760500048';
  const defaultMessage = encodeURIComponent(
    'Hello Eco Green Garden! I would like to inquire about your landscape design & nursery services.'
  );
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${defaultMessage}`;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2">
      {/* Hover Tooltip Badge */}
      <span
        className={`bg-stone-900 text-white text-xs font-medium px-3 py-1.5 rounded-full shadow-lg border border-stone-700/80 whitespace-nowrap transition-all duration-300 pointer-events-none ${
          isHovered ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-2'
        }`}
      >
        Chat with Us on WhatsApp
      </span>

      {/* Floating Button */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        aria-label="Chat on WhatsApp with Eco Green Garden"
        className="group relative flex items-center justify-center w-14 h-14 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-full shadow-[0_4px_20px_rgba(37,211,102,0.4)] hover:shadow-[0_6px_25px_rgba(37,211,102,0.6)] transition-all duration-300 transform hover:scale-110 active:scale-95"
      >
        {/* Pulse Ripple Effect */}
        <span className="absolute -inset-1 rounded-full bg-[#25D366] opacity-40 animate-ping pointer-events-none group-hover:opacity-0" />

        {/* WhatsApp Official SVG Logo */}
        {/* <svg
          className="w-7 h-7 fill-current relative z-10"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-1.15 4.195 4.25-1.115zm4.877-3.415c-.477-.238-2.825-1.395-3.262-1.554-.436-.159-.754-.238-1.072.238-.318.477-1.233 1.554-1.511 1.872-.279.318-.557.357-1.034.119-.477-.238-2.015-.743-3.839-2.37-1.419-1.265-2.377-2.828-2.655-3.305-.279-.477-.03-.735.208-.973.214-.213.477-.557.715-.835.238-.278.318-.476.477-.794.159-.318.079-.596-.04-.835-.119-.238-1.072-2.583-1.47-3.537-.387-.927-.78-.801-1.072-.815-.278-.014-.596-.016-.914-.016-.318 0-.834.119-1.272.596-.437.477-1.67 1.63-1.67 3.974 0 2.343 1.709 4.607 1.947 4.925.238.318 3.364 5.137 8.149 7.202 1.138.492 2.027.786 2.72 1.006 1.144.364 2.185.313 3.008.19.919-.137 2.825-1.154 3.222-2.266.397-1.113.397-2.067.278-2.266-.119-.198-.437-.318-.914-.556z" />
        </svg> */}

          <FaWhatsapp className="relative z-10 h-8 w-8" />
      </a>
    </div>
  );
};

export default WhatsAppButton;
