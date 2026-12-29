import type { MoodKey } from './chatMoodShapes';

export function MoodSvg({ mood, size = 22 }: { mood: MoodKey; size?: number }) {
  switch (mood) {
    case 'wave':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9.2" fill="#FFD43B" stroke="#050608" strokeWidth="2.1" />
          <circle cx="7.4" cy="13.4" r="1.4" fill="#FF4D8D" opacity="0.85" />
          <circle cx="16.6" cy="13.4" r="1.4" fill="#FF4D8D" opacity="0.85" />
          <circle cx="9.2" cy="10.4" r="1.35" fill="#050608" />
          <circle cx="14.8" cy="10.4" r="1.35" fill="#050608" />
          <circle cx="9.6" cy="9.9" r="0.45" fill="#FFFBEB" />
          <circle cx="15.2" cy="9.9" r="0.45" fill="#FFFBEB" />
          <path d="M8.6 14.5Q12 17.6 15.4 14.5" stroke="#050608" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'bolt':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M13.5 2L4.2 13.8H11.6L10.4 22L19.8 10.2H12.4L13.5 2Z"
            fill="#FFD43B"
            stroke="#050608"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path d="M12.5 5.5L8.2 12.2H12.8L12 17.2" stroke="#FB923C" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'rocket':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M7.5 16.5L3.5 20.5L6.5 19.5L8 21L9.5 17.5Z" fill="#FB923C" stroke="#050608" strokeWidth="1.6" strokeLinejoin="round" />
          <path
            d="M14.5 3.8C17.8 3.8 20.2 6.2 20.2 9.5C18.2 13.8 14.8 16.8 10.2 17.8L6.2 13.8C7.2 9.2 10.2 5.8 14.5 3.8Z"
            fill="#FFFBEB"
            stroke="#050608"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <circle cx="14.2" cy="9.8" r="2.2" fill="#22D3EE" stroke="#050608" strokeWidth="1.6" />
          <path d="M15.8 4.2C17.8 4.8 19.2 6.2 19.8 8.2" stroke="#FF4D8D" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'chai':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M7.8 5.2Q8.8 3 9.8 5.2M11.8 5.2Q12.8 3 13.8 5.2" stroke="#22D3EE" strokeWidth="1.9" strokeLinecap="round" />
          <rect x="4" y="8" width="12.5" height="11.2" rx="3.5" fill="#FB923C" stroke="#050608" strokeWidth="2.1" />
          <path d="M5.5 9.5H15" stroke="#FFFBEB" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M16.5 11H18.7C19.8 11 20.3 11.8 20.3 13.2C20.3 14.5 19.8 15.2 18.7 15.2H16.5" stroke="#050608" strokeWidth="2" strokeLinecap="round" />
          <circle cx="8.2" cy="13.8" r="1" fill="#050608" />
          <circle cx="12.3" cy="13.8" r="1" fill="#050608" />
          <path d="M9.3 15.7Q10.3 16.7 11.3 15.7" stroke="#050608" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'star':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 2.4L14.7 8.4L21.2 9.2L16.3 13.7L17.7 20.2L12 16.8L6.3 20.2L7.7 13.7L2.8 9.2L9.3 8.4L12 2.4Z"
            fill="#FFD43B"
            stroke="#050608"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <circle cx="10.1" cy="11.3" r="1.05" fill="#050608" />
          <circle cx="13.9" cy="11.3" r="1.05" fill="#050608" />
          <circle cx="8.5" cy="13" r="0.9" fill="#FF4D8D" />
          <circle cx="15.5" cy="13" r="0.9" fill="#FF4D8D" />
        </svg>
      );
    case 'alien':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M8.5 5.8L6.5 3M15.5 5.8L17.5 3" stroke="#050608" strokeWidth="2" strokeLinecap="round" />
          <circle cx="6.2" cy="2.8" r="1.2" fill="#FFD43B" stroke="#050608" strokeWidth="1.4" />
          <circle cx="17.8" cy="2.8" r="1.2" fill="#FFD43B" stroke="#050608" strokeWidth="1.4" />
          <path
            d="M5 12C5 7.8 8 5.2 12 5.2C16 5.2 19 7.8 19 12C19 16.6 15.6 20.5 12 20.5C8.4 20.5 5 16.6 5 12Z"
            fill="#4ADE80"
            stroke="#050608"
            strokeWidth="2.1"
          />
          <ellipse cx="9.1" cy="12" rx="1.8" ry="2.4" transform="rotate(-14 9.1 12)" fill="#050608" />
          <ellipse cx="14.9" cy="12" rx="1.8" ry="2.4" transform="rotate(14 14.9 12)" fill="#050608" />
          <circle cx="9.5" cy="11.2" r="0.6" fill="#FFFBEB" />
          <circle cx="15.3" cy="11.2" r="0.6" fill="#FFFBEB" />
          <path d="M10.2 16.4Q12 17.7 13.8 16.4" stroke="#050608" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'ghost':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M5.5 12.2C5.5 7.4 8.4 4.2 12 4.2C15.6 4.2 18.5 7.4 18.5 12.2V19.6L15.8 17.8L13.5 19.8L12 18L10.5 19.8L8.2 17.8L5.5 19.6V12.2Z"
            fill="#E0F2FE"
            stroke="#050608"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <circle cx="9.6" cy="11.2" r="1.4" fill="#050608" />
          <circle cx="14.4" cy="11.2" r="1.4" fill="#050608" />
          <circle cx="7.8" cy="13.4" r="1.1" fill="#FF4D8D" opacity="0.8" />
          <circle cx="16.2" cy="13.4" r="1.1" fill="#FF4D8D" opacity="0.8" />
          <ellipse cx="12" cy="14.2" rx="1.2" ry="1.4" fill="#A855F7" stroke="#050608" strokeWidth="1.2" />
        </svg>
      );
    case 'bug':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M5 10.5L2.8 9.2M5 14L2.5 14M5.4 17.2L3.2 18.8M19 10.5L21.2 9.2M19 14L21.5 14M18.6 17.2L20.8 18.8" stroke="#050608" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M9.5 6.5L7.8 3.5M14.5 6.5L16.2 3.5" stroke="#050608" strokeWidth="1.9" strokeLinecap="round" />
          <ellipse cx="12" cy="13.2" rx="6.6" ry="6.8" fill="#FF4D8D" stroke="#050608" strokeWidth="2.1" />
          <circle cx="9.6" cy="11.8" r="1.9" fill="#FFFBEB" stroke="#050608" strokeWidth="1.4" />
          <circle cx="14.4" cy="11.8" r="1.9" fill="#FFFBEB" stroke="#050608" strokeWidth="1.4" />
          <circle cx="9.9" cy="11.9" r="0.9" fill="#050608" />
          <circle cx="14.7" cy="11.9" r="0.9" fill="#050608" />
          <path d="M9.8 15.8Q12 17.2 14.2 15.8" stroke="#050608" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case 'ufo':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M9 15.5L7 21H17L15 15.5Z" fill="#22D3EE" opacity="0.7" />
          <path d="M8 10.5C8 7.5 9.8 5.5 12 5.5C14.2 5.5 16 7.5 16 10.5" fill="#A855F7" stroke="#050608" strokeWidth="2" />
          <ellipse cx="12" cy="12.5" rx="9" ry="3.6" fill="#FFD43B" stroke="#050608" strokeWidth="2.1" />
          <circle cx="7.5" cy="12.5" r="1" fill="#FF4D8D" />
          <circle cx="12" cy="12.8" r="1" fill="#4ADE80" />
          <circle cx="16.5" cy="12.5" r="1" fill="#22D3EE" />
        </svg>
      );
  }
}
