// 6Pack-/Skills-Quelle für den Plan-Build (Owner 2026-12-02: Trainings-SOT liegt
// unter plan-dev/training/6pack).
// Fitness-Dateien (z. B. src/lib/db/local/historyEntries.js) importieren
// `../../../views/SixPack/workoutDoc.js` — in fitness-dev löst
// vite-miniapp-submodules.mjs solche Adressen über den Plan-Nachbarn auf. Hier
// in plan-dev zeigt dieselbe Adresse auf die eigene trainings-Quelle: dieselbe
// Idee wie das Fitness-Overlay (vite-fitness-overlay.mjs), nur für die
// 6Pack-/Skills-Pfade.
// Bare-Imports aus 6Pack-Dateien (react, lucide …) lösen aus plan-devs
// node_modules auf — sonst gäbe es zwei React-Instanzen. 6Pack-eigene
// Dependencies (eigene Paketgrenze, siehe AGENTS.md) fallen über den
// this.resolve-Miss auf die natürliche node_modules-Auflösung zurück.
import { dirname, isAbsolute, relative, resolve, sep } from 'path'
import { existsSync, statSync } from 'fs'

const EXTS = ['', '.js', '.jsx', '.mjs', '.json', '/index.js', '/index.jsx']
const isFile = (p) => existsSync(p) && statSync(p).isFile()

export function sixpackSources({ planRoot, fitnessRoot }) {
  const sixpack = resolve(planRoot, 'training/6pack')
  const skills = resolve(sixpack, 'skills')
  const hasSkills = existsSync(skills)

  const maps = [
    fitnessRoot && { local: resolve(fitnessRoot, 'src/views/SixPack'), source: sixpack },
    { local: resolve(planRoot, 'src/views/SixPack'), source: sixpack },
    fitnessRoot && hasSkills && { local: resolve(fitnessRoot, 'src/views/Skills'), source: skills },
    hasSkills && { local: resolve(planRoot, 'src/views/Skills'), source: skills },
  ].filter(Boolean)

  const sourceRoots = [sixpack, hasSkills && skills].filter(Boolean)

  return {
    name: 'plan-sixpack-sources',
    enforce: 'pre',
    async resolveId(source, importer) {
      if (!importer || importer.startsWith('\0')) return null
      const request = source.split('?')[0]
      const importerPath = importer.split('?')[0]

      if (!request.startsWith('.') && !isAbsolute(request)) {
        if (
          !importerPath.includes(`${sep}node_modules${sep}`) &&
          sourceRoots.some((dir) => importerPath.startsWith(`${dir}${sep}`))
        ) {
          const hit = await this.resolve(request, resolve(planRoot, 'package.json'), { skipSelf: true })
          if (hit) return hit
        }
        return null
      }

      const target = isAbsolute(request) ? request : resolve(dirname(importerPath), request)
      for (const map of maps) {
        if (target !== map.local && !target.startsWith(`${map.local}${sep}`)) continue
        const rel = relative(map.local, target)
        const base = resolve(map.source, rel)
        for (const ext of EXTS) {
          const candidate = base + ext
          if (isFile(candidate)) return candidate
        }
      }
      return null
    },
  }
}
