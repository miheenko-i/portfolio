import React from 'react';

// Keys refer to the original numbered frames in case-studies.js. Only label
// artwork that needs context. Full-bleed photos, films and covers stay clear.
export const caseArtwork = {
  'case-mcg': {
    3: { label: 'Our values · Desktop' },
    4: { label: 'Menu and values · Mobile' },
    5: { label: 'Our values · Desktop' },
    6: { label: 'Menu and values · Mobile' },
    9: { label: 'Contact · Desktop and mobile' },
  },
  'case-online-banking': {
    2: { label: 'Travel rewards' },
    3: { label: 'Plan comparison', light: true },
    6: { label: 'Loan estimate' },
    10: { label: 'Branch calendar' },
    11: { label: 'Client record' },
    13: { label: 'Branch adviser', light: true },
    14: { label: 'Direct sales team' },
    16: { label: 'CEO dashboard' },
    17: { label: 'Recruitment timeline', light: true },
  },
  'case-zyxel-keenetic': {
    2: { label: 'Before', light: true },
    3: { label: 'After', light: true },
    5: { label: 'Home network', light: true },
    9: { label: 'Family profiles' },
    10: { label: 'Temporary pause' },
    14: { label: 'Warranty records' },
    15: { label: 'Remote access', light: true },
    17: { label: 'Keenetic Cloud' },
    19: { label: 'Keenetic Cloud' },
    21: { label: 'Keenetic Cloud' },
    25: { label: 'Local search', light: true },
    26: { label: 'Remote search' },
    28: { label: 'Network topology' },
    29: { label: 'Extender details', light: true },
  },
  'case-intana': {
    3: { label: 'Business card' },
    6: { label: 'Document folders', outline: <Folders /> },
    8: { label: 'Acquisition brief' },
    10: { label: 'Presentation cover' },
    11: { label: 'Lease review slide' },
    12: { label: 'Handover checklist' },
    13: { label: 'Field guide' },
    15: { label: 'Event badges', outline: <Badges x={489} y={234} width={386} /> },
    17: { label: 'Social posts', light: true },
    18: { label: 'Event posts' },
    19: { label: 'Real estate · Service page' },
    20: { label: 'Mobile pages' },
  },
  'case-di-group': {
    5: { label: 'Business card' },
    6: { label: 'Staff and visitor badges', outline: <Badges x={495} y={241} width={378} /> },
    8: { label: 'Prototype test plan', tight: true },
    9: { label: 'Presentation cover' },
    10: { label: 'Product slide' },
    11: { label: 'Material detail slide', light: true },
    12: { label: 'Product posts' },
    13: { label: 'Company posts' },
    14: { label: 'Homepage' },
  },
  'case-mighty-buildings': {
    4: { label: 'Business cards' },
    6: { label: 'Project book' },
    7: { label: 'Invitation and envelope', light: true },
    8: { label: 'Open house badges', light: true, outline: <Badges x={499} y={233} width={388} /> },
    14: { label: 'Website concept' },
  },
  'case-mino': {
    4: { label: 'Moving box labels', light: true, outline: <LabelSheet /> },
    6: { label: 'Business card' },
    7: { label: 'Moving guide' },
    8: { label: 'Presentation cover' },
    9: { label: 'Packing guide' },
    10: { label: 'Packing tip post' },
    11: { label: 'Social posts' },
    12: { label: 'Website concept', light: true },
  },
  'case-bryan-harwood-branding': {
    14: { label: 'Business card' },
    16: { label: 'Session notebook' },
    17: { label: 'Conversation cards', outline: <CardStacks /> },
    19: { label: 'Coaching posts' },
    20: { label: 'Communication posts' },
    21: { label: 'LinkedIn banners' },
    22: { label: 'Video call background' },
    23: { label: 'Website concept' },
    24: { label: 'Mobile concept' },
  },
  'case-homesmile': {
    2: { label: 'Search wireframes' },
    4: { label: 'Interface icons' },
    18: { label: 'Social campaign', tight: true },
  },
};

// The inserts share the image's 1440 × 1080 coordinate system. Each pair
// is centred on the horizontal and vertical axes of its original frame.
function Badges({ x, y, width }) {
  const half = width / 2 + 14;
  const height = 1080 - 2 * y;
  // The clip sits in front of the rim and passes through the slot.
  // Both contours stop at its sides, keeping the SVG transparent.
  const rim = `M-7 -34 H${18 - half} a18 18 0 0 0 -18 18
    V${height - 4} a18 18 0 0 0 18 18 H${half - 18}
    a18 18 0 0 0 18 -18 V-16 a18 18 0 0 0 -18 -18 H7`;
  return [x, 1440 - x].map(cx => (
    <g key={cx} transform={'translate(' + cx + ' ' + y + ')'}>
      <path d={rim} />
      <path d="M-7 -23 H-34 a6 6 0 0 0 0 12 H34 a6 6 0 0 0 0 -12 H7" />
      <path d="M-151 -260 L-18 -109 Q-14 -104 -14 -99 V-74
               C-14 -61 -3 -62 -3 -56 V-54 C-3 -50 -7 -50 -7 -44
               V-23 a7 7 0 0 0 14 0 V-44
               C7 -50 3 -50 3 -54 V-56 C3 -62 14 -61 14 -74 V-99
               Q14 -104 18 -109 L151 -260" />
      <path d="M-115 -260 L-4 -124 Q0 -119 4 -124 L115 -260
               M-14 -99 H14 M-14 -77 H14" />
    </g>
  ));
}

function Folders() {
  return [241, 739].map(x => (
    <g key={x} transform={'translate(' + x + ' 215)'}>
      <path d="M0 650q-9 0-9-9V2q0-10 10-10h22q8 0 13-7l10-14q5-7 13-7h115q8 0 13 7l10 14q5 7 13 7h241q9 0 9 8" />
    </g>
  ));
}

function LabelSheet() {
  return (
    <>
      <path d="M706 350a14 14 0 0 0 28 0h612q18 0 18 18v344q0 18-18 18H734a14 14 0 0 0-28 0H94q-18 0-18-18V368q0-18 18-18Z" />
      <path strokeDasharray="9 11" d="M720 365v350" />
    </>
  );
}

function CardStacks() {
  return [208, 746].map(x => (
    <g key={x} transform={'translate(' + x + ' 226)'}>
      <path d="M10 638h486V10M20 648h486V20" />
    </g>
  ));
}

export function CaseArtwork({ item }) {
  return (
    <>
      {item.outline && (
        <svg className="s-art-outline" viewBox="0 0 1440 1080" aria-hidden="true" focusable="false"
          fill="none" stroke="currentColor" strokeLinejoin="round" strokeLinecap="round">
          {item.outline}
        </svg>
      )}
      <figcaption className="s-art-label" data-light={item.light} data-tight={item.tight}>
        {item.label}
      </figcaption>
    </>
  );
}
