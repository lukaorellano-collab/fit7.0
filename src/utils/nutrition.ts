import type { NivelActividad, ObjetivoPrincipal, Sexo } from '@/types'

export const FACTORES_ACTIVIDAD: Record<NivelActividad, number> = {
  sedentario: 1.2, ligero: 1.375, moderado: 1.55, alto: 1.725, muy_alto: 1.9
}

export const AJUSTE_CALORIAS_POR_OBJETIVO: Record<ObjetivoPrincipal, number> = {
  perder_grasa: -15,
  mantener: 0,
  ganar_masa: 10
}

export function limitarAjusteCalorias(porcentaje: number) {
  return Math.max(-50, Math.min(50, Number.isFinite(porcentaje) ? porcentaje : 0))
}

export function estimarCalorias({ pesoKg, alturaCm, edad, sexo, actividad, objetivo, ajustePct }: {
  pesoKg: number; alturaCm: number; edad: number; sexo: Sexo; actividad: NivelActividad; objetivo: ObjetivoPrincipal; ajustePct?: number
}) {
  if (![pesoKg, alturaCm, edad].every((n) => Number.isFinite(n) && n > 0) || sexo === 'otro') return null
  const metabolismoBasal = 10 * pesoKg + 6.25 * alturaCm - 5 * edad + (sexo === 'masculino' ? 5 : -161)
  const mantenimiento = metabolismoBasal * FACTORES_ACTIVIDAD[actividad]
  const ajuste = limitarAjusteCalorias(ajustePct ?? AJUSTE_CALORIAS_POR_OBJETIVO[objetivo])
  return { metabolismoBasal: Math.round(metabolismoBasal), mantenimiento: Math.round(mantenimiento), ajustePct: ajuste, objetivo: Math.max(1200, Math.round((mantenimiento * (1 + ajuste / 100)) / 10) * 10) }
}

export function sugerirMacros(calorias: number, pesoKg: number) {
  const proteina = Math.round(pesoKg * 1.8)
  const grasa = Math.round(pesoKg * 0.8)
  return { proteina, grasa, carbohidratos: Math.max(0, Math.round((calorias - proteina * 4 - grasa * 9) / 4)) }
}

export function caloriasDesdeMacros(proteina: number, carbohidratos: number, grasa: number) {
  return proteina * 4 + carbohidratos * 4 + grasa * 9
}
