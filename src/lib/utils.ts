type Classe = string | number | null | undefined | false | Classe[];

/**
 * Junta classes CSS condicionalmente, ignorando valores falsos.
 * Não resolve conflitos do Tailwind (não usa tailwind-merge) — a ordem
 * das classes no componente é que define a precedência.
 */
export function cn(...valores: Classe[]): string {
  const partes: string[] = [];

  for (const valor of valores) {
    if (!valor) continue;
    if (Array.isArray(valor)) {
      const aninhado = cn(...valor);
      if (aninhado) partes.push(aninhado);
      continue;
    }
    partes.push(String(valor));
  }

  return partes.join(' ');
}
