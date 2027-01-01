export const shareSize = { width: 1200, height: 630 };

/** A page's social image, drawn at build time by app/share/[file]/route.tsx. */
export const shareImage = (name: string, alt: string) => ({ url: `/share/${name}.png`, ...shareSize, alt });
