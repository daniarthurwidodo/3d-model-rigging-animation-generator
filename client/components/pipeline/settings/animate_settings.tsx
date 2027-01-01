import { useAnimationPresets } from '~/hooks/use_animation_presets'
import { MAX_ANIMATIONS } from '~/lib/pipeline'

export function AnimateSettings() {
  const { options, selectedCount, toggle } = useAnimationPresets()

  return (
    <fieldset className="presets">
      <legend>
        Animations ({selectedCount} of {MAX_ANIMATIONS})
      </legend>
      {options.map(({ preset, isSelected, isDisabled }) => (
        <label key={preset}>
          <input
            type="checkbox"
            checked={isSelected}
            disabled={isDisabled}
            onChange={() => toggle(preset)}
          />
          {preset}
        </label>
      ))}
    </fieldset>
  )
}
