export function normalizar(texto = '') {
  return String(texto)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

export function singular(palabra) {
  const p = normalizar(palabra)
  if (p.length > 4 && /(ones|ores|anes|enes|ines)$/.test(p)) return p.slice(0, -2)
  if (p.length > 3 && p.endsWith('es') && !/[aeiou]es$/.test(p)) return p.slice(0, -2)
  if (p.length > 3 && p.endsWith('s')) return p.slice(0, -1)
  return p
}

export const singularFrase = (f) => normalizar(f).split(' ').map(singular).join(' ')

/** Formas de nombrar un ingrediente: nombre, plural, sinónimos y sus singulares */
export function formas(ing) {
  if (ing._formas) return ing._formas
  const set = new Set()
  ;[ing.nombre, ing.nombrePlural, ...(ing.sinonimos ? ing.sinonimos.split(',') : [])]
    .filter(Boolean)
    .forEach((f) => {
      set.add(normalizar(f))
      set.add(singularFrase(f))
    })
  Object.defineProperty(ing, '_formas', { value: set, enumerable: false })
  return set
}

/** Variantes de lo escrito para comparar: tal cual, en singular y sin la "s" final en palabras de más de 3 letras ("camotes" -> "camote"; singular() da "camot") */
export function variantes(consulta) {
  const q = normalizar(consulta)
  return [...new Set([q, singularFrase(q), q.split(' ').map((w) => (w.length > 3 ? w.replace(/s$/, '') : w)).join(' ')])]
}

/** Filtro del buscador: ignora acentos, mayúsculas, plurales y busca en sinónimos */
export function coincide(ing, consulta) {
  const vs = variantes(consulta)
  if (!vs[0]) return true
  for (const f of formas(ing)) if (vs.some((v) => f.includes(v))) return true
  return false
}

/** Ordena para que primero aparezcan los que empiezan con lo buscado */
export function relevancia(ing, consulta) {
  const q = normalizar(consulta)
  const n = normalizar(ing.nombre)
  if (n === q) return 0
  if (n.startsWith(q)) return 1
  if ([...formas(ing)].some((f) => f.startsWith(q))) return 2
  return 3
}

/**
 * Detecta si un ingrediente nuevo es una variante de uno de la lista.
 *   "Papa negra" -> Papa, "Cebolla morada grande" -> Cebolla, "Queso tybo light" -> Queso cremoso
 * Busca la forma más larga (nombre, plural o sinónimo) que aparezca como palabras completas.
 */
export function detectarEquivalente(nombre, ingredientes) {
  const n = normalizar(nombre)
  if (n.length < 3) return null
  const frase = ` ${n.split(' ').map(singular).join(' ')} `
  const original = ` ${n} `
  let mejor = null
  let largo = 0
  for (const ing of ingredientes) {
    if (ing.esPersonalizado) continue
    for (const f of formas(ing)) {
      if (f === n || f.length < 3) continue
      if ((frase.includes(` ${f} `) || original.includes(` ${f} `)) && f.length > largo) {
        mejor = ing
        largo = f.length
      }
    }
  }
  return mejor
}
