/**
 * Hikayelerin gri tonlu kaynak resimleri: kendi çizimimiz (SVG), dış görsel
 * yok. `duotone-image` bunları iki token rengine indirir; gravür etkisini
 * görmek için ışık-gölge geçişi geniş tutuldu.
 */

const svg = (body: string, w = 1600, h = 700) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)}`;

/** Sisli vadi, taş kemerli köprü, nehir; üstte bulutlar. */
export const BRIDGE = svg(`
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="gainsboro"/><stop offset="0.55" stop-color="white"/><stop offset="1" stop-color="silver"/></linearGradient>
<linearGradient id="far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="darkgray"/><stop offset="1" stop-color="lightgray"/></linearGradient>
<linearGradient id="near" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="dimgray"/><stop offset="1" stop-color="black"/></linearGradient>
<linearGradient id="river" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="lightgray"/><stop offset="1" stop-color="gray"/></linearGradient>
<filter id="soft"><feGaussianBlur stdDeviation="18"/></filter>
<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9 0.04" numOctaves="2" seed="7"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope="0.35"/></feComponentTransfer></filter>
</defs>
<rect width="1600" height="700" fill="url(#sky)"/>
<g filter="url(#soft)" fill="white" opacity="0.9"><ellipse cx="300" cy="140" rx="260" ry="50"/><ellipse cx="1150" cy="110" rx="320" ry="60"/><ellipse cx="820" cy="200" rx="200" ry="34"/></g>
<path d="M0 360 C180 270 320 300 470 250 C640 195 760 290 920 240 C1080 190 1240 260 1600 210 L1600 700 L0 700Z" fill="url(#far)"/>
<path d="M0 470 C200 420 340 450 520 410 C700 370 820 430 1000 400 C1200 365 1380 420 1600 380 L1600 700 L0 700Z" fill="gray"/>
<rect y="500" width="1600" height="200" fill="url(#river)"/>
<path d="M140 466 L1460 466 L1460 500 L140 500Z" fill="black"/>
<path d="M180 440 H1420" stroke="black" stroke-width="6"/><path d="M200 440 V468 M280 440 V468 M360 440 V468 M440 440 V468 M520 440 V468 M600 440 V468 M680 440 V468 M760 440 V468 M840 440 V468 M920 440 V468 M1000 440 V468 M1080 440 V468 M1160 440 V468 M1240 440 V468 M1320 440 V468 M1400 440 V468" stroke="black" stroke-width="5"/>
<path d="M140 503 H1460" stroke="white" stroke-width="7"/>
<path d="M160 500 L1440 500 L1440 610 L1320 610 A90 85 0 0 0 1140 610 L1100 610 A90 85 0 0 0 920 610 L890 610 A90 85 0 0 0 710 610 L680 610 A90 85 0 0 0 500 610 L460 610 A90 85 0 0 0 280 610 L160 610Z" fill="url(#near)"/>
<path d="M280 610 A90 85 0 0 1 460 610 M500 610 A90 85 0 0 1 680 610 M710 610 A90 85 0 0 1 890 610 M920 610 A90 85 0 0 1 1100 610 M1140 610 A90 85 0 0 1 1320 610" fill="none" stroke="white" stroke-width="9"/>
<path d="M0 420 C90 430 180 470 240 530 C290 580 300 640 270 700 L0 700Z M1600 405 C1510 425 1420 470 1360 530 C1310 580 1300 640 1330 700 L1600 700Z" fill="black"/>
<g stroke="white" stroke-width="3" opacity="0.5"><path d="M360 650 H480 M740 662 H860 M1120 650 H1240"/></g>
<rect width="1600" height="700" filter="url(#grain)"/>
`);

/** Gece şehir silueti: yüksek karşıtlık, pencerelerde ışık. */
export const SKYLINE = svg(`
<defs>
<radialGradient id="glow" cx="0.5" cy="0.35" r="0.7"><stop offset="0" stop-color="white"/><stop offset="0.5" stop-color="gray"/><stop offset="1" stop-color="black"/></radialGradient>
</defs>
<rect width="1600" height="700" fill="url(#glow)"/>
<circle cx="800" cy="230" r="90" fill="white" opacity="0.9"/>
<g fill="black">
<rect x="0" y="430" width="140" height="270"/><rect x="150" y="360" width="110" height="340"/><rect x="270" y="470" width="160" height="230"/>
<rect x="440" y="300" width="90" height="400"/><rect x="540" y="410" width="150" height="290"/><rect x="700" y="380" width="120" height="320"/>
<rect x="830" y="260" width="100" height="440"/><rect x="940" y="440" width="170" height="260"/><rect x="1120" y="340" width="110" height="360"/>
<rect x="1240" y="460" width="150" height="240"/><rect x="1400" y="390" width="200" height="310"/>
</g>
<g fill="white" opacity="0.75">
<rect x="465" y="330" width="10" height="14"/><rect x="495" y="370" width="10" height="14"/><rect x="855" y="300" width="10" height="14"/><rect x="890" y="350" width="10" height="14"/>
<rect x="175" y="400" width="10" height="14"/><rect x="1150" y="380" width="10" height="14"/><rect x="1430" y="430" width="10" height="14"/><rect x="980" y="480" width="10" height="14"/>
</g>
`);
