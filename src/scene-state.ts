export type Stage = 'hero' | 'work' | 'about' | 'contact'

type SceneState = {
  stage: Stage
  /** 0..1 through the hero section */
  hero: number
  /** 0..1 through the four work chapters */
  work: number
  about: number
  contact: number
  pointerX: number
  pointerY: number
  reduced: boolean
}

export const sceneState: SceneState = {
  stage: 'hero',
  hero: 0,
  work: 0,
  about: 0,
  contact: 0,
  pointerX: 0,
  pointerY: 0,
  reduced: false,
}

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v))
