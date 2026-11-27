'use client';

import Image from 'next/image';
import { useState } from 'react';

/**
 * Imagem de fundo do hero.
 *
 * Enquanto `/public/hero-estudantes.webp` não existir, o `onError` esconde a
 * imagem e o fundo azul do hero permanece visível, sem quebrar a página.
 */
export function HeroImagem() {
  const [indisponivel, setIndisponivel] = useState(false);

  if (indisponivel) return null;

  return (
    <Image
      src="/hero-estudantes.webp"
      alt=""
      fill
      priority
      sizes="100vw"
      className="object-cover object-center"
      onError={() => setIndisponivel(true)}
    />
  );
}
