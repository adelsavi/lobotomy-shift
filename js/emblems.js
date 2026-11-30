// Project Moon 风格 SVG 矢量身份工牌与组织纹章（用于主角五出身、动态晋升光环与无图关键NPC）
window.UF = window.UF || {};

window.UF.getIdentityEmblemSvg = function (key, tier = 1) {
  const palettes = {
    employee: { bg: "#11161d", ring: "#5882b8", glow: "rgba(88,130,184,0.28)", acc: "#d8dee9", code: "WING-09" },
    syndicate: { bg: "#181111", ring: "#c95348", glow: "rgba(201,83,72,0.28)", acc: "#e6b89c", code: "SYN-26" },
    fixer: { bg: "#141418", ring: "#c9a25f", glow: "rgba(201,162,95,0.28)", acc: "#f3dfb6", code: "HANA-IX" },
    researcher: { bg: "#0f1918", ring: "#59b59d", glow: "rgba(89,181,157,0.28)", acc: "#bceae0", code: "OBS-L12" },
    lobotomy_employee: {
      bg: "#10141b",
      ring: tier >= 5 ? "#f5d061" : tier >= 4 ? "#e05252" : tier >= 3 ? "#e69f45" : tier >= 2 ? "#76d7ea" : "#7e8ea3",
      glow: tier >= 5 ? "rgba(245,208,97,0.34)" : tier >= 4 ? "rgba(224,82,82,0.3)" : "rgba(118,215,234,0.22)",
      acc: tier >= 5 ? "#fff4cc" : "#d8e4f0",
      code: `L-CORP ${["Ⅰ", "Ⅱ", "Ⅲ", "Ⅳ", "Ⅴ"][Math.max(0, Math.min(4, tier - 1))]}`
    },
    broker: { bg: "#141316", ring: "#9ca3b0", glow: "rgba(201,162,95,0.22)", acc: "#d6b26f", code: "BROKER" }
  };

  const p = palettes[key] || palettes.fixer;

  let glyph = "";
  if (key === "employee") {
    glyph = `
      <rect x="20" y="25" width="24" height="17" rx="2" fill="none" stroke="${p.acc}" stroke-width="1.8"/>
      <path d="M27 25v-3.5h10V25" fill="none" stroke="${p.acc}" stroke-width="1.8"/>
      <line x1="20" y1="31" x2="44" y2="31" stroke="${p.ring}" stroke-width="1.5"/>
      <rect x="30" y="29" width="4" height="5" rx="0.8" fill="${p.ring}"/>
    `;
  } else if (key === "syndicate") {
    glyph = `
      <path d="M21 43 L38 20 L43 22 L40 27" fill="none" stroke="${p.acc}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="39" cy="39" r="4.5" fill="none" stroke="${p.ring}" stroke-width="1.8"/>
      <path d="M42 42 L46 46 M44 44 L41 47" stroke="${p.ring}" stroke-width="1.6" stroke-linecap="round"/>
    `;
  } else if (key === "fixer") {
    glyph = `
      <polygon points="32,16 44,23 44,37 32,45 20,37 20,23" fill="none" stroke="${p.ring}" stroke-width="1.6"/>
      <line x1="24" y1="39" x2="40" y2="21" stroke="${p.acc}" stroke-width="2" stroke-linecap="round"/>
      <line x1="40" y1="39" x2="24" y2="21" stroke="${p.acc}" stroke-width="2" stroke-linecap="round"/>
      <circle cx="32" cy="30" r="2.2" fill="${p.ring}"/>
    `;
  } else if (key === "researcher") {
    glyph = `
      <circle cx="32" cy="30" r="10.5" fill="none" stroke="${p.acc}" stroke-width="1.8"/>
      <circle cx="32" cy="30" r="4.5" fill="none" stroke="${p.ring}" stroke-width="1.5"/>
      <path d="M24 22 L40 38" stroke="${p.ring}" stroke-width="1.3" stroke-dasharray="2.5 2"/>
      <line x1="17" y1="30" x2="21.5" y2="30" stroke="${p.acc}" stroke-width="1.6"/>
      <line x1="42.5" y1="30" x2="47" y2="30" stroke="${p.acc}" stroke-width="1.6"/>
    `;
  } else if (key === "lobotomy_employee") {
    const stars = Array.from({ length: Math.max(1, Math.min(5, tier)) }, (_, i) => {
      const x = 32 + (i - (Math.min(5, tier) - 1) / 2) * 5.2;
      return `<circle cx="${x.toFixed(1)}" cy="46.5" r="1.4" fill="${p.ring}"/>`;
    }).join("");
    glyph = `
      <path d="M19 25 Q26 19 32 25 Q38 19 45 25 L41 37 L32 41 L23 37 Z" fill="none" stroke="${p.acc}" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="32" cy="29" r="3.6" fill="none" stroke="${p.ring}" stroke-width="1.7"/>
      <line x1="32" y1="16" x2="32" y2="21" stroke="${p.ring}" stroke-width="1.6"/>
      ${stars}
    `;
  } else {
    glyph = `
      <path d="M21 38 C21 24, 43 24, 43 38" fill="none" stroke="${p.acc}" stroke-width="1.8"/>
      <path d="M25 22 L32 16 L39 22" fill="none" stroke="${p.ring}" stroke-width="1.6"/>
      <circle cx="28" cy="31" r="1.7" fill="${p.ring}"/>
      <circle cx="36" cy="31" r="1.7" fill="${p.ring}"/>
      <line x1="25" y1="42" x2="39" y2="42" stroke="${p.ring}" stroke-width="1.4"/>
    `;
  }

  return `
    <svg viewBox="0 0 64 64" class="pm-emblem-svg" aria-hidden="true">
      <defs>
        <radialGradient id="em-bg-${key}-${tier}" cx="50%" cy="40%" r="65%">
          <stop offset="0%" stop-color="${p.glow}" />
          <stop offset="100%" stop-color="${p.bg}" />
        </radialGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="8" fill="url(#em-bg-${key}-${tier})" stroke="${p.ring}" stroke-opacity="0.7" stroke-width="1.4"/>
      <circle cx="32" cy="30" r="21" fill="none" stroke="${p.ring}" stroke-opacity="0.28" stroke-dasharray="3 2.5" stroke-width="1"/>
      <path d="M8 14 V8 H14 M50 8 H56 V14 M8 50 V56 H14 M50 56 H56 V50" fill="none" stroke="${p.ring}" stroke-width="1.3"/>
      ${glyph}
      <text x="32" y="57" text-anchor="middle" fill="${p.ring}" font-size="6.2" font-family="monospace" font-weight="700" letter-spacing="0.8">${p.code}</text>
    </svg>
  `;
};
