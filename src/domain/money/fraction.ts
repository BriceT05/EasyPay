/** Valeur intermédiaire exacte d'un calcul financier (D-08) : jamais stockée ni convertie en Number. */
export type Fraction = { readonly numerator: bigint; readonly denominator: bigint };

function greatestCommonDivisor(a: bigint, b: bigint): bigint {
  return b === 0n ? a : greatestCommonDivisor(b, a % b);
}

export function fraction(numerator: bigint, denominator = 1n): Fraction {
  if (denominator <= 0n) throw new RangeError('Le dénominateur doit être strictement positif.');
  const absolute = numerator < 0n ? -numerator : numerator;
  const divisor = greatestCommonDivisor(absolute, denominator);
  return { numerator: numerator / divisor, denominator: denominator / divisor };
}

export function add(a: Fraction, b: Fraction): Fraction {
  return fraction(
    a.numerator * b.denominator + b.numerator * a.denominator,
    a.denominator * b.denominator,
  );
}

/** Négatif si « a » est plus petit, positif s'il est plus grand, sinon zéro. */
export function compare(a: Fraction, b: Fraction): number {
  const difference = a.numerator * b.denominator - b.numerator * a.denominator;
  return Number(difference > 0n) - Number(difference < 0n);
}

/** Arrondi bancaire : au plus proche et, à mi-chemin, vers l'entier pair. Résultat final seulement. */
export function roundHalfEven({ numerator, denominator }: Fraction): bigint {
  let floor = numerator / denominator;
  let remainder = numerator % denominator;
  if (remainder < 0n) {
    floor -= 1n;
    remainder += denominator;
  }
  const twice = remainder * 2n;
  const roundUp = twice > denominator || (twice === denominator && floor % 2n !== 0n);
  return roundUp ? floor + 1n : floor;
}
