import { useNodeSettings } from '~/hooks/use_node_settings'
import { ANIMATION_PRESETS, MAX_ANIMATIONS, NODE_KIND } from '~/lib/pipeline'

export function useAnimationPresets() {
  const {
    settings: { presets },
    update,
  } = useNodeSettings(NODE_KIND.ANIMATE)
  const isFull = presets.length >= MAX_ANIMATIONS

  const options = ANIMATION_PRESETS.map((preset) => {
    const isSelected = presets.includes(preset)
    return { preset, isSelected, isDisabled: isFull && !isSelected }
  })

  function toggle(preset: string) {
    const next = presets.includes(preset)
      ? presets.filter((selected) => selected !== preset)
      : [...presets, preset]
    update({ presets: next })
  }

  return { options, selectedCount: presets.length, toggle }
}
