// Banderas de las ligas nacionales como SVG (los emojis de bandera no se ven en Windows).
const FLAGS = {
  eng: (<><rect width="30" height="20" fill="#fff" /><rect x="13" width="4" height="20" fill="#CE1124" /><rect y="8" width="30" height="4" fill="#CE1124" /></>),
  esp: (<><rect width="30" height="20" fill="#AA151B" /><rect y="5" width="30" height="10" fill="#F1BF00" /></>),
  ita: (<><rect width="30" height="20" fill="#fff" /><rect width="10" height="20" fill="#009246" /><rect x="20" width="10" height="20" fill="#CE2B37" /></>),
  ger: (<><rect width="30" height="20" fill="#000" /><rect y="6.67" width="30" height="6.67" fill="#DD0000" /><rect y="13.33" width="30" height="6.67" fill="#FFCE00" /></>),
  fra: (<><rect width="30" height="20" fill="#fff" /><rect width="10" height="20" fill="#0055A4" /><rect x="20" width="10" height="20" fill="#EF4135" /></>),
  ned: (<><rect width="30" height="20" fill="#fff" /><rect width="30" height="6.67" fill="#AE1C28" /><rect y="13.33" width="30" height="6.67" fill="#21468B" /></>),
};

// Liga → bandera de su país.
export const LEAGUE_FLAGS = {
  premier: 'eng', laliga: 'esp', seriea: 'ita', bundesliga: 'ger', ligue1: 'fra', eredivisie: 'ned',
};
const COUNTRY = { eng: 'Inglaterra', esp: 'España', ita: 'Italia', ger: 'Alemania', fra: 'Francia', ned: 'Países Bajos' };

export default function Flag({ code, className = '' }) {
  if (!FLAGS[code]) return null;
  return (
    <svg className={`flag ${className}`} viewBox="0 0 30 20" role="img" aria-label={`Bandera de ${COUNTRY[code]}`}>
      {FLAGS[code]}
    </svg>
  );
}

export const LeagueFlag = ({ league, className }) => (LEAGUE_FLAGS[league] ? <Flag code={LEAGUE_FLAGS[league]} className={className} /> : null);
