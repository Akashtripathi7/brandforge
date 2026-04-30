import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function hexToRgb(hex: string) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

export function generateLogoSVG(
  brandName: string,
  palette: { primary: string; secondary: string; accent: string },
  style: string,
  variant: number
): string {
  const name = brandName || "Brand";
  const initial = name.charAt(0).toUpperCase();
  const words = name.split(" ");
  const initials =
    words.length > 1
      ? words
          .slice(0, 2)
          .map((w) => w.charAt(0).toUpperCase())
          .join("")
      : initial;

  const shapes: Record<string, string> = {
    geometric: generateGeometricLogo(initials, palette, variant),
    minimal: generateMinimalLogo(initials, palette, variant),
    bold: generateBoldLogo(initials, palette, variant),
    playful: generatePlayfulLogo(initials, palette, variant),
    luxury: generateLuxuryLogo(initials, palette, variant),
  };

  const styleKey =
    style.toLowerCase().includes("geometric")
      ? "geometric"
      : style.toLowerCase().includes("minimal")
      ? "minimal"
      : style.toLowerCase().includes("bold")
      ? "bold"
      : style.toLowerCase().includes("playful")
      ? "playful"
      : style.toLowerCase().includes("luxury")
      ? "luxury"
      : "geometric";

  return shapes[styleKey] || shapes.geometric;
}

function generateGeometricLogo(
  initials: string,
  palette: { primary: string; secondary: string; accent: string },
  variant: number
): string {
  const configs = [
    {
      bg: palette.primary,
      shape: `<polygon points="120,20 220,200 20,200" fill="${palette.accent}" opacity="0.3"/>`,
      textColor: "#ffffff",
    },
    {
      bg: palette.secondary,
      shape: `<rect x="30" y="30" width="180" height="180" fill="${palette.primary}" opacity="0.2" transform="rotate(45 120 120)"/>`,
      textColor: "#ffffff",
    },
    {
      bg: palette.accent,
      shape: `<circle cx="120" cy="120" r="90" fill="${palette.primary}" opacity="0.25"/>`,
      textColor: "#ffffff",
    },
    {
      bg: palette.primary,
      shape: `<polygon points="120,10 230,65 230,175 120,230 10,175 10,65" fill="${palette.accent}" opacity="0.3"/>`,
      textColor: "#ffffff",
    },
  ];

  const c = configs[variant % configs.length];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">
    <rect width="240" height="240" rx="24" fill="${c.bg}"/>
    ${c.shape}
    <text x="120" y="145" font-family="Inter, system-ui, sans-serif" font-size="${initials.length > 1 ? "72" : "96"}" font-weight="700" fill="${c.textColor}" text-anchor="middle" dominant-baseline="middle">${initials}</text>
  </svg>`;
}

function generateMinimalLogo(
  initials: string,
  palette: { primary: string; secondary: string; accent: string },
  variant: number
): string {
  const configs = [
    {
      bg: "#ffffff",
      textColor: palette.primary,
      border: `<rect x="4" y="4" width="232" height="232" rx="20" fill="none" stroke="${palette.primary}" stroke-width="3"/>`,
    },
    {
      bg: palette.primary,
      textColor: "#ffffff",
      border: `<line x1="20" y1="180" x2="220" y2="180" stroke="${palette.accent}" stroke-width="4"/>`,
    },
    {
      bg: "#0f0f0f",
      textColor: palette.accent,
      border: `<circle cx="120" cy="120" r="108" fill="none" stroke="${palette.accent}" stroke-width="2"/>`,
    },
    {
      bg: "#fafafa",
      textColor: palette.secondary,
      border: `<rect x="20" y="20" width="200" height="200" rx="0" fill="none" stroke="${palette.secondary}" stroke-width="2"/>`,
    },
  ];

  const c = configs[variant % configs.length];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">
    <rect width="240" height="240" rx="24" fill="${c.bg}"/>
    ${c.border}
    <text x="120" y="128" font-family="Inter, system-ui, sans-serif" font-size="${initials.length > 1 ? "80" : "100"}" font-weight="300" fill="${c.textColor}" text-anchor="middle" dominant-baseline="middle" letter-spacing="4">${initials}</text>
  </svg>`;
}

function generateBoldLogo(
  initials: string,
  palette: { primary: string; secondary: string; accent: string },
  variant: number
): string {
  const configs = [
    {
      bg: palette.primary,
      stripe: `<rect x="0" y="160" width="240" height="80" rx="0" fill="${palette.accent}"/>`,
      textColor: "#ffffff",
    },
    {
      bg: "#1a1a1a",
      stripe: `<rect x="0" y="0" width="240" height="80" fill="${palette.primary}"/>`,
      textColor: palette.accent,
    },
    {
      bg: palette.accent,
      stripe: `<rect x="0" y="0" width="120" height="240" fill="${palette.primary}" opacity="0.6"/>`,
      textColor: "#ffffff",
    },
    {
      bg: palette.secondary,
      stripe: `<polygon points="0,240 240,120 240,240" fill="${palette.primary}" opacity="0.5"/>`,
      textColor: "#ffffff",
    },
  ];

  const c = configs[variant % configs.length];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">
    <rect width="240" height="240" rx="24" fill="${c.bg}"/>
    ${c.stripe}
    <text x="120" y="128" font-family="Inter, system-ui, sans-serif" font-size="${initials.length > 1 ? "88" : "112"}" font-weight="900" fill="${c.textColor}" text-anchor="middle" dominant-baseline="middle">${initials}</text>
  </svg>`;
}

function generatePlayfulLogo(
  initials: string,
  palette: { primary: string; secondary: string; accent: string },
  variant: number
): string {
  const configs = [
    {
      bg: palette.accent,
      deco: `<circle cx="40" cy="40" r="25" fill="${palette.primary}" opacity="0.6"/><circle cx="200" cy="200" r="20" fill="${palette.secondary}" opacity="0.6"/>`,
      textColor: "#ffffff",
    },
    {
      bg: palette.primary,
      deco: `<circle cx="30" cy="210" r="30" fill="${palette.accent}" opacity="0.5"/><circle cx="210" cy="30" r="20" fill="${palette.secondary}" opacity="0.5"/>`,
      textColor: "#ffffff",
    },
    {
      bg: "#fff5f0",
      deco: `<circle cx="60" cy="60" r="40" fill="${palette.primary}" opacity="0.15"/><circle cx="180" cy="180" r="50" fill="${palette.accent}" opacity="0.15"/>`,
      textColor: palette.primary,
    },
    {
      bg: palette.secondary,
      deco: `<polygon points="190,10 230,80 150,80" fill="${palette.accent}" opacity="0.4"/><polygon points="10,160 60,240 0,240" fill="${palette.primary}" opacity="0.4"/>`,
      textColor: "#ffffff",
    },
  ];

  const c = configs[variant % configs.length];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">
    <rect width="240" height="240" rx="32" fill="${c.bg}"/>
    ${c.deco}
    <text x="120" y="128" font-family="Inter, system-ui, sans-serif" font-size="${initials.length > 1 ? "76" : "100"}" font-weight="800" fill="${c.textColor}" text-anchor="middle" dominant-baseline="middle">${initials}</text>
  </svg>`;
}

function generateLuxuryLogo(
  initials: string,
  palette: { primary: string; secondary: string; accent: string },
  variant: number
): string {
  const goldConfigs = [
    {
      bg: "#0a0a0a",
      gold: "#C9A84C",
      deco: `<circle cx="120" cy="120" r="100" fill="none" stroke="#C9A84C" stroke-width="1" opacity="0.5"/><circle cx="120" cy="120" r="90" fill="none" stroke="#C9A84C" stroke-width="0.5" opacity="0.3"/>`,
    },
    {
      bg: "#1a1209",
      gold: "#D4AF37",
      deco: `<polygon points="120,15 228,75 228,165 120,225 12,165 12,75" fill="none" stroke="#D4AF37" stroke-width="1" opacity="0.5"/>`,
    },
    {
      bg: "#0d0d0d",
      gold: "#BFA054",
      deco: `<rect x="15" y="15" width="210" height="210" fill="none" stroke="#BFA054" stroke-width="1" opacity="0.4"/><rect x="25" y="25" width="190" height="190" fill="none" stroke="#BFA054" stroke-width="0.5" opacity="0.3"/>`,
    },
    {
      bg: palette.primary,
      gold: "#E8D48B",
      deco: `<line x1="40" y1="120" x2="80" y2="120" stroke="#E8D48B" stroke-width="1"/><line x1="160" y1="120" x2="200" y2="120" stroke="#E8D48B" stroke-width="1"/>`,
    },
  ];

  const c = goldConfigs[variant % goldConfigs.length];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">
    <rect width="240" height="240" rx="8" fill="${c.bg}"/>
    ${c.deco}
    <text x="120" y="128" font-family="Georgia, 'Times New Roman', serif" font-size="${initials.length > 1 ? "72" : "96"}" font-weight="400" fill="${c.gold}" text-anchor="middle" dominant-baseline="middle" letter-spacing="6">${initials}</text>
  </svg>`;
}

export function svgToDataUrl(svg: string): string {
  const encoded = encodeURIComponent(svg);
  return `data:image/svg+xml;charset=utf-8,${encoded}`;
}

export function downloadSVG(svgContent: string, filename: string) {
  const blob = new Blob([svgContent], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename}.svg`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadPNG(svgContent: string, filename: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const img = new Image();
  const svgBlob = new Blob([svgContent], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);

  img.onload = () => {
    ctx.drawImage(img, 0, 0, 512, 512);
    URL.revokeObjectURL(url);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const pngUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = pngUrl;
      a.download = `${filename}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(pngUrl);
    });
  };
  img.src = url;
}
