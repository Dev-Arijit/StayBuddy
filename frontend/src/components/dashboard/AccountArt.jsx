import { Check, UserRound } from "lucide-react";

export function Campus() {
  return <svg className="campusArt" viewBox="0 0 320 100" aria-hidden="true">
    <path fill="var(--wash)" d="M9 94Q16 57 56 64Q64 25 114 43Q149 -21 209 28Q266 15 271 69Q298 60 312 94Z"/>
    <g fill="var(--border)"><path d="M48 32q8-12 17-6 12-19 23 0 12-1 14 6zM221 16q13-17 23-6 9-2 16 6z"/></g>
    <path fill="var(--success-bg)" d="M0 95Q27 81 58 87Q105 66 149 86Q212 65 267 86Q294 81 320 95Z"/>
    <g fill="var(--building)">
      <path d="M86 53h145v39H86z"/>
      <path d="M151 32h56v60h-56z"/>
    </g>
    <path fill="var(--primary)" opacity=".68" d="M80 55l11-11h136l10 11z"/>
    <path fill="var(--card)" d="M150 33h56v59h-56z"/>
    <path fill="var(--royal)" d="M143 35l35-17 35 17z"/>
    <path d="M85 70h65m56 0h25M150 36h56" stroke="var(--card)" opacity=".7" strokeWidth="2"/>
    <path d="M165 93h26M161 96h34" stroke="var(--muted)" strokeWidth="2" />
    <rect x="170" y="71" width="16" height="21" fill="var(--secondary)"/>
    {[96,116,136,159,174,189,214].map(x=><g key={x} fill="var(--window)">
      {x>150 && x<205 && <rect x={x} y="40" width="8" height="10" rx="1"/>}
      <rect x={x} y="57" width="8" height="10" rx="1"/>
      {x!==174 && <rect x={x} y="74" width="8" height="10" rx="1"/>}
    </g>)}
    {[38,66,246,274].map((x,i)=><g key={x} transform={"translate("+x+" 92) scale(" + (i===1||i===2?1:.7) + ")"}>
      <ellipse cy="-30" rx="16" ry="22" fill={i%2?"var(--foliage)":"var(--pine)"} />
      <path stroke="var(--secondary)" strokeWidth="3" d="M0 0v-32m0 16l-8-8" />
    </g>)}
    <path d="M65 93q6-17 16-4 12-9 16 4zm163 0q11-18 18-5 10-15 15 5z" fill="var(--foliage)"/>
    <path d="M22 94H298" stroke="var(--foliage)" strokeWidth="2" strokeLinecap="round"/>
  </svg>;
}

export function Clipboard() {
  return <div className="clipboardArt" aria-hidden="true">
    <div><UserRound /><i/><i/><i/></div><Check />
  </div>;
}
