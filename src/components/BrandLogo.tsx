interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = 'h-9 w-11' }: BrandLogoProps) {
  return (
    <svg
      viewBox="0 0 64 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="phBlueTeal" x1="4" y1="6" x2="60" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1D63DC" />
          <stop offset="52%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#2DD4BF" />
        </linearGradient>
      </defs>
      {/* Stylized P */}
      <path
        d="M8 40L15 8H28.5C35.2 8 38.8 11.4 37.6 17.4C36.4 23.4 31.6 26.8 24.8 26.8H18.4L15.6 40H8ZM19.8 20.4H24.6C27.6 20.4 29.6 19.1 30.1 16.9C30.6 14.8 29.2 13.7 26.3 13.7H21.2L19.8 20.4Z"
        fill="#1D63DC"
      />
      {/* Stylized H / + accent in teal */}
      <path
        d="M36 40L41.8 12H49.2L46.9 22.8H54.4L56.7 12H63.5L57.7 40H50.3L52.8 28.4H45.3L42.8 40H36Z"
        fill="url(#phBlueTeal)"
      />
    </svg>
  );
}
