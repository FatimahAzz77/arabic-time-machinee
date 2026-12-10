const P = {
  logout: 'M10 17l5-5-5-5M15 12H3M14 3h7v18h-7',
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10', map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14', user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6',
  gear: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19 12l2-1-1-3-2 .5-1.5-1.5.5-2-3-1-1 2h-2l-1-2-3 1 .5 2L5.5 8.5 3.5 8l-1 3 2 1v2l-2 1 1 3 2-.5 1.5 1.5-.5 2 3 1 1-2h2l1 2 3-1-.5-2 1.5-1.5 2 .5 1-3-2-1z',
  book: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v13', flag: 'M5 21V4M5 5h12l-2 4 2 4H5', scroll: 'M7 4h11v13a3 3 0 01-3 3H6a3 3 0 003-3V6a2 2 0 00-2-2zM10 9h5M10 13h5',
  lock: 'M6 11h12v10H6zM8 11V8a4 4 0 018 0v3', check: 'M4 12l5 5L20 6', x: 'M5 5l14 14M19 5L5 19', sound: 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11', mute: 'M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6',
  play: 'M7 4l13 8-13 8z', slow: 'M4 12h6M7 8l-3 4 3 4M13 5v14M13 12h8', globe: 'M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18', key: 'M14 10a4 4 0 10-3 3.9L11 15l2 .5.5 2 2 .5 1-1v-2l3-3.5',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', up: 'M5 15l7-7 7 7', down: 'M5 9l7 7 7-7', chest: 'M4 10h16v10H4zM4 10a8 3 0 0116 0M12 13v3', help: 'M9 9a3 3 0 116 0c0 2-3 2-3 5M12 18h.01',
  sparkle: 'M12 3v6M12 15v6M3 12h6M15 12h6', award: 'M12 14a5 5 0 100-10 5 5 0 000 10zM8.5 13.5L7 21l5-3 5 3-1.5-7.5',
};
export default function Icon({ name, size = 22, className = '', title }) {
  return (
    <svg className={`icon ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden={title ? undefined : 'true'} role={title ? 'img' : undefined}>
      {title && <title>{title}</title>}
      <path d={P[name] || P.help} />
    </svg>
  );
}
