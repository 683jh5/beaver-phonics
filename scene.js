/* 비버와 통나무 다리. 직접 그린 그림 */
const SCENE = `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
<rect class="sky" x="-900" y="-900" width="2200" height="1200"/><circle class="sun" cx="322" cy="62" r="26"/>
<path class="hill1" d="M0 168C60 118 120 128 178 158S310 118 400 150V300H0z"/><path transform="matrix(-1 0 0 1 .5 0)" class="hill1" d="M0 168C60 118 120 128 178 158S310 118 400 150V300H0z"/><path transform="matrix(-1 0 0 1 799.5 0)" class="hill1" d="M0 168C60 118 120 128 178 158S310 118 400 150V300H0z"/><path class="hill2" d="M0 192C70 162 150 188 220 178S350 160 400 184V300H0z"/><path transform="matrix(-1 0 0 1 .5 0)" class="hill2" d="M0 192C70 162 150 188 220 178S350 160 400 184V300H0z"/><path transform="matrix(-1 0 0 1 799.5 0)" class="hill2" d="M0 192C70 162 150 188 220 178S350 160 400 184V300H0z"/>
<g class="tree"><path d="M44 182V146" stroke-width="7"/><path class="leaf" d="M44 86l24 40H56l18 30H14l18-30H20z"/><path d="M362 180v-28" stroke-width="6"/><path class="leaf" d="M362 102l19 32h-9l14 24h-48l14-24h-9z"/></g>
<path class="water" d="M-900 206H1300V320H-900z"/><path class="ripple" d="M18 232h44M96 250h30M300 236h52M338 262h40M30 276h50M-120 244h60M-240 270h48M-330 228h40M470 252h56M590 232h44M640 274h60"/>
<g class="dam"><rect x="96" y="246" width="230" height="26" rx="13"/><rect x="74" y="222" width="236" height="26" rx="13"/><circle class="cut" cx="313" cy="259" r="13"/><circle class="cut" cx="297" cy="235" r="13"/><circle class="rg" cx="313" cy="259" r="6.500"/><circle class="rg" cx="297" cy="235" r="6.500"/><path class="lines" d="M112 240h60M196 233h50M128 264h72M222 257h56"/></g>
<g class="beaver"><path class="tail" d="M252 214c22-6 54-22 62-8 7 14-26 24-60 20z"/><path class="tl" d="M268 212l10 11M282 208l9 12M296 204l6 12M272 222l20-14M288 222l18-14"/>
<path class="fur" d="M150 224c-6-52 18-78 52-78s60 26 54 78z"/><path class="belly" d="M172 224c-3-32 10-48 30-48s34 16 31 48z"/>
<circle class="fur" cx="164" cy="82" r="13"/><circle class="fur" cx="240" cy="82" r="13"/><circle class="in" cx="164" cy="83" r="6"/><circle class="in" cx="240" cy="83" r="6"/>
<path class="fur" d="M148 118c0-32 22-50 54-50s54 18 54 50c0 28-22 42-54 42s-54-14-54-42z"/>
<ellipse class="belly" cx="202" cy="132" rx="31" ry="22"/><path class="tooth" d="M194 142h16v15q-8 4-16 0z"/><path class="tl2" d="M202 143v14"/>
<path class="nose" d="M190 117q12-7 24 0-3 12-12 12t-12-12z"/><circle class="eye" cx="178" cy="106" r="6"/><circle class="eye" cx="226" cy="106" r="6"/><circle class="gl" cx="180" cy="104" r="2"/><circle class="gl" cx="228" cy="104" r="2"/>
<path class="scarf" d="M156 154q46 26 92 0l4 16q-50 28-100 0z"/><path class="scarf" d="M232 172l22 26-20 6-14-28z"/>
<path class="arm" d="M158 186q-20 12-12 30"/><path class="arm" d="M246 188q16 10 8 28"/></g></svg>`;
