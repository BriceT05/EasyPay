import { type CSSProperties, useState } from 'react';

const digits = [...'0123456789'];

/**
 * Montant dont les chiffres défilent vers leur nouvelle valeur (DESIGN_SYSTEM §5).
 * Au premier affichage, rien ne bouge.
 */
export function RollingAmount({ text, className }: { text: string; className: string }) {
  const [initialText] = useState(text);
  const characters = [...text];

  return (
    <span
      data-changed={text === initialText ? undefined : ''}
      className={`rolling ${className}`}
      style={{ '--characters': characters.length } as CSSProperties}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex">
        {characters.map((character, index) => {
          // Compté depuis la droite : les unités restent les unités quand le montant s'allonge.
          const place = characters.length - index;
          if (!/\d/.test(character)) return <span key={`${place}${character}`}>{character}</span>;
          return (
            <span key={place} className="rolling-digit">
              <span
                className="rolling-column"
                style={{ transform: `translateY(${Number(character) * -10}%)` }}
              >
                {digits.map((digit) => (
                  <span key={digit}>{digit}</span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
