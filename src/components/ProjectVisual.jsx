import './styles/ProjectVisual.css';

/**
 * Small drawn diagrams for project cards that have no photo or video.
 * They illustrate the kind of work only: no client data appears in them.
 * Colours come from the theme tokens, so they follow light and dark mode.
 */
const Label = ({ x, y, children, anchor = 'middle', className = '' }) => (
  <text x={x} y={y} textAnchor={anchor} className={className}>{children}</text>
);

const Check = ({ x, y }) => (
  <>
    <circle cx={x} cy={y} r="8" className="v-teal" />
    <path d={`M${x - 3.5} ${y}l2.5 3 5-6`} className="v-tick" />
  </>
);

const VISUALS = {
  platform: (
    <>
      {['ERP', 'AP', 'AR'].map((name, i) => (
        <g key={name}>
          <path d={`M66 ${46 + i * 44}C90 ${46 + i * 44} 88 90 110 90`} className="v-line" />
          <rect x="22" y={32 + i * 44} width="44" height="28" rx="6" className="v-box" />
          <Label x={44} y={50 + i * 44}>{name}</Label>
        </g>
      ))}
      <rect x="110" y="60" width="60" height="60" rx="12" className="v-accent" />
      <Label x={140} y={87} className="v-on">Tax</Label>
      <Label x={140} y={102} className="v-on">logic</Label>
      <path d="M170 90h22" className="v-line" />
      <rect x="192" y="42" width="66" height="96" rx="8" className="v-box" />
      <Label x={225} y={62}>Return</Label>
      <path d="M202 76h46M202 90h46M202 104h30" className="v-rule" />
      <Check x={244} y={122} />
    </>
  ),
  pipeline: (
    <>
      <path d="M46 90h188" className="v-line" />
      {[
        [40, 'Extract', 'M-8 -7h16v14h-16zM-8 -2h16M-2 -7v14'],
        [107, 'Clean', 'M-9 -7h18l-7 8v7l-4 -2v-5z'],
        [173, 'Map', 'M-9 -6h6l6 12h6M-9 6h6l6 -12h6'],
        [240, 'Load', 'M0 -9v12M-5 -2l5 5 5 -5M-9 8h18'],
      ].map(([x, name, icon], i) => (
        <g key={name}>
          <circle cx={x} cy="90" r="22" className={i % 2 ? 'v-teal' : 'v-accent'} />
          <path d={icon} transform={`translate(${x} 90)`} className="v-icon" />
          <Label x={x} y={132}>{name}</Label>
        </g>
      ))}
    </>
  ),
  ai: (
    <>
      <path d="M92 90h26M162 90h26" className="v-line" />
      {[12, 6, 0].map((d) => (
        <rect key={d} x={22 + d} y={46 + d} width="58" height="76" rx="6" className="v-box v-solid" />
      ))}
      <path d="M32 64h38M32 78h38M32 92h24" className="v-rule" />
      <circle cx="140" cy="90" r="24" className="v-accent" />
      <path d="M140 75l4 11 11 4-11 4-4 11-4-11-11-4 11-4z" className="v-spark" />
      <rect x="188" y="48" width="70" height="84" rx="8" className="v-box" />
      <path d="M200 66h46M200 80h46M200 94h32" className="v-rule" />
      <Check x={242} y={116} />
      <Label x={57} y={156}>Sources</Label>
      <Label x={223} y={156}>Draft advice</Label>
    </>
  ),
  controls: (
    <>
      <rect x="34" y="26" width="212" height="128" rx="10" className="v-box" />
      {['Governance', 'Risk assessment', 'Control design', 'Control testing'].map((name, i) => (
        <g key={name}>
          {i > 0 ? <path d={`M46 ${26 + i * 32}h188`} className="v-rule" /> : null}
          <Label x={50} y={46 + i * 32} anchor="start">{name}</Label>
          <Check x={224} y={42 + i * 32} />
        </g>
      ))}
    </>
  ),
  diligence: (
    <>
      <rect x="28" y="30" width="150" height="120" rx="10" className="v-box" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M42 ${50 + i * 20}h56M112 ${50 + i * 20}h20M146 ${50 + i * 20}h18`} className="v-rule" />
      ))}
      <path d="M210 118l28 28" className="v-handle" />
      <circle cx="184" cy="92" r="36" className="v-lens" />
      <Label x={184} y={89}>GST</Label>
      <Label x={184} y={104}>risk</Label>
    </>
  ),
  growth: (
    <>
      <path d="M52 146h176" className="v-line" />
      <rect x="76" y="76" width="50" height="70" rx="5" className="v-muted" />
      <rect x="154" y="55" width="50" height="91" rx="5" className="v-accent" />
      <Label x={179} y={44} className="v-big">+30%</Label>
      <Label x={101} y={164}>Before</Label>
      <Label x={179} y={164}>After</Label>
    </>
  ),
  coffee: (
    <>
      <path d="M116 54c-7-9 7-13 0-23M140 54c-7-9 7-13 0-23M164 54c-7-9 7-13 0-23" className="v-line" />
      <path d="M182 78h13a17 17 0 0 1 0 34h-17" className="v-lens v-hollow" />
      <path d="M94 66h92v40a32 32 0 0 1-32 32h-28a32 32 0 0 1-32-32z" className="v-accent" />
      <Label x={140} y={104} className="v-on v-mid">ReFresh</Label>
      <path d="M78 150h124" className="v-line" />
    </>
  ),
};

function ProjectVisual({ name }) {
  return (
    <svg viewBox="0 0 280 180" className="project-media project-visual" aria-hidden="true">
      {VISUALS[name] ?? null}
    </svg>
  );
}

export default ProjectVisual;
