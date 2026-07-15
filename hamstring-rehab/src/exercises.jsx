// 햄스트링 재활 운동 목록 + 사람 일러스트 (SVG)
// 각 일러스트는 CSS 애니메이션으로 동작을 반복해서 보여준다.

const SKIN = '#c1935f'
const BODY = '#1d3a28'
const LIMB = '#0ea24e'
const MAT = '#cdeeda'

function LyingLegRaise() {
  return (
    <svg viewBox="0 0 220 130" className="exercise-svg" aria-label="누워서 다리 들기 동작">
      <rect x="10" y="105" width="200" height="8" rx="4" fill={MAT} />
      {/* 머리 */}
      <circle cx="35" cy="95" r="11" fill={SKIN} />
      {/* 몸통 */}
      <line x1="46" y1="98" x2="105" y2="100" stroke={BODY} strokeWidth="12" strokeLinecap="round" />
      {/* 팔 */}
      <line x1="60" y1="100" x2="90" y2="103" stroke={LIMB} strokeWidth="7" strokeLinecap="round" />
      {/* 굽힌 다리 (지지) */}
      <polyline points="105,100 130,72 155,100" fill="none" stroke={LIMB} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      {/* 올리는 다리 */}
      <g className="anim-raise-leg">
        <line x1="105" y1="98" x2="175" y2="98" stroke={LIMB} strokeWidth="9" strokeLinecap="round" />
        <line x1="175" y1="98" x2="188" y2="95" stroke={SKIN} strokeWidth="7" strokeLinecap="round" />
      </g>
    </svg>
  )
}

function TowelStretch() {
  return (
    <svg viewBox="0 0 220 130" className="exercise-svg" aria-label="수건 햄스트링 스트레칭 동작">
      <rect x="10" y="105" width="200" height="8" rx="4" fill={MAT} />
      <circle cx="35" cy="95" r="11" fill={SKIN} />
      <line x1="46" y1="98" x2="105" y2="100" stroke={BODY} strokeWidth="12" strokeLinecap="round" />
      {/* 바닥에 편 다리 */}
      <line x1="105" y1="100" x2="180" y2="100" stroke={LIMB} strokeWidth="9" strokeLinecap="round" />
      {/* 위로 든 다리 + 수건 */}
      <g className="anim-hold-stretch">
        <line x1="105" y1="98" x2="112" y2="35" stroke={LIMB} strokeWidth="9" strokeLinecap="round" />
        <line x1="112" y1="35" x2="118" y2="24" stroke={SKIN} strokeWidth="7" strokeLinecap="round" />
        {/* 수건 */}
        <path d="M 70 80 Q 95 45 113 30" fill="none" stroke="#ff9f1c" strokeWidth="5" strokeLinecap="round" />
      </g>
      {/* 팔 (수건 잡기) */}
      <line x1="60" y1="98" x2="72" y2="80" stroke={LIMB} strokeWidth="7" strokeLinecap="round" />
    </svg>
  )
}

function GluteBridge() {
  return (
    <svg viewBox="0 0 220 130" className="exercise-svg" aria-label="글루트 브릿지 동작">
      <rect x="10" y="105" width="200" height="8" rx="4" fill={MAT} />
      <circle cx="35" cy="95" r="11" fill={SKIN} />
      {/* 들어올리는 몸통 + 엉덩이 (어깨 기준 회전) */}
      <g className="anim-bridge">
        <line x1="46" y1="97" x2="115" y2="97" stroke={BODY} strokeWidth="12" strokeLinecap="round" />
      </g>
      {/* 팔 */}
      <line x1="58" y1="100" x2="92" y2="103" stroke={LIMB} strokeWidth="7" strokeLinecap="round" />
      {/* 허벅지: 무릎 기준으로 회전해 엉덩이를 따라 올라감 */}
      <g className="anim-bridge-thigh">
        <line x1="140" y1="68" x2="115" y2="97" stroke={LIMB} strokeWidth="9" strokeLinecap="round" />
      </g>
      {/* 종아리 (바닥 고정) */}
      <line x1="140" y1="68" x2="162" y2="101" stroke={LIMB} strokeWidth="9" strokeLinecap="round" />
    </svg>
  )
}

function StandingStretch() {
  return (
    <svg viewBox="0 0 220 130" className="exercise-svg" aria-label="서서 햄스트링 스트레칭 동작">
      <rect x="10" y="118" width="200" height="6" rx="3" fill={MAT} />
      {/* 낮은 발판 */}
      <rect x="140" y="98" width="40" height="20" rx="3" fill="#e4f4e9" stroke="#9cc7ab" />
      <g className="anim-lean">
        {/* 머리 */}
        <circle cx="72" cy="30" r="11" fill={SKIN} />
        {/* 숙이는 몸통 */}
        <line x1="78" y1="40" x2="95" y2="78" stroke={BODY} strokeWidth="12" strokeLinecap="round" />
        {/* 뻗는 팔 */}
        <line x1="85" y1="55" x2="125" y2="80" stroke={LIMB} strokeWidth="7" strokeLinecap="round" />
      </g>
      {/* 지지하는 다리 */}
      <line x1="95" y1="78" x2="95" y2="118" stroke={LIMB} strokeWidth="9" strokeLinecap="round" />
      {/* 발판에 올린 다리 (스트레칭 대상) */}
      <line x1="95" y1="80" x2="155" y2="96" stroke={LIMB} strokeWidth="9" strokeLinecap="round" />
      <line x1="155" y1="96" x2="163" y2="90" stroke={SKIN} strokeWidth="7" strokeLinecap="round" />
    </svg>
  )
}

function SeatedKneeExtension() {
  return (
    <svg viewBox="0 0 220 130" className="exercise-svg" aria-label="앉아서 무릎 펴기 동작">
      <rect x="10" y="118" width="200" height="6" rx="3" fill={MAT} />
      {/* 의자 */}
      <rect x="55" y="75" width="50" height="8" rx="3" fill="#e4f4e9" stroke="#9cc7ab" />
      <line x1="60" y1="83" x2="60" y2="118" stroke="#9cc7ab" strokeWidth="5" strokeLinecap="round" />
      <line x1="100" y1="83" x2="100" y2="118" stroke="#9cc7ab" strokeWidth="5" strokeLinecap="round" />
      {/* 머리 */}
      <circle cx="80" cy="28" r="11" fill={SKIN} />
      {/* 몸통 */}
      <line x1="80" y1="39" x2="80" y2="75" stroke={BODY} strokeWidth="12" strokeLinecap="round" />
      {/* 팔 */}
      <line x1="80" y1="52" x2="95" y2="68" stroke={LIMB} strokeWidth="7" strokeLinecap="round" />
      {/* 고정된 허벅지 */}
      <line x1="80" y1="74" x2="112" y2="76" stroke={LIMB} strokeWidth="9" strokeLinecap="round" />
      {/* 펴는 종아리 */}
      <g className="anim-extend-knee">
        <line x1="112" y1="76" x2="118" y2="112" stroke={LIMB} strokeWidth="8" strokeLinecap="round" />
        <line x1="118" y1="112" x2="128" y2="114" stroke={SKIN} strokeWidth="6" strokeLinecap="round" />
      </g>
    </svg>
  )
}

export const EXERCISES = [
  {
    id: 'leg-raise',
    name: '누워서 다리 들기',
    description: '바로 누워 한쪽 무릎을 세우고, 반대쪽 다리를 편 채로 천천히 들어올렸다 내립니다.',
    duration: 60,
    reps: '10회 × 2세트 (양쪽)',
    Illustration: LyingLegRaise,
  },
  {
    id: 'towel-stretch',
    name: '수건 햄스트링 스트레칭',
    description: '누워서 발바닥에 수건을 걸고, 무릎을 편 채 다리를 몸 쪽으로 당겨 15~30초 유지합니다.',
    duration: 60,
    reps: '30초 유지 × 2회 (양쪽)',
    Illustration: TowelStretch,
  },
  {
    id: 'glute-bridge',
    name: '글루트 브릿지',
    description: '무릎을 세우고 누워 엉덩이를 천천히 들어올려 어깨-골반-무릎이 일직선이 되게 합니다.',
    duration: 60,
    reps: '10회 × 2세트',
    Illustration: GluteBridge,
  },
  {
    id: 'standing-stretch',
    name: '서서 햄스트링 스트레칭',
    description: '낮은 발판에 다리를 올리고 무릎을 편 채, 허리를 곧게 유지하며 상체를 천천히 숙입니다.',
    duration: 60,
    reps: '20초 유지 × 3회 (양쪽)',
    Illustration: StandingStretch,
  },
  {
    id: 'knee-extension',
    name: '앉아서 무릎 펴기',
    description: '의자에 앉아 무릎을 천천히 펴서 다리가 수평이 되면 3초 유지 후 내립니다.',
    duration: 60,
    reps: '10회 × 2세트 (양쪽)',
    Illustration: SeatedKneeExtension,
  },
]
