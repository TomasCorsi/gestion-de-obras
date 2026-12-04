// Filtros de selección múltiple guardados en la URL como texto separado por "|".
const SEP = "|";
export const listaFiltro = (v: string): string[] => (v ? v.split(SEP).filter(Boolean) : []);
export const unirFiltro = (vs: string[]): string => vs.filter(Boolean).join(SEP);
/** true si no hay filtro o si alguno de los valores coincide */
export const pasaFiltro = (filtro: string, ...valores: (string | null | undefined)[]): boolean => {
  const l = listaFiltro(filtro);
  return !l.length || valores.some((v) => v != null && l.includes(String(v)));
};
