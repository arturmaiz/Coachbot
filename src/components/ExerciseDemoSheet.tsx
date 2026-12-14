import { useEffect, useRef } from 'react'
import { XIcon } from '@phosphor-icons/react'
import { ExerciseDemo } from '#/components/ExerciseDemo'

/**
 * Shows an Exercise Demo over the current screen: a bottom sheet on phones,
 * a centred panel on larger screens. Closing it unmounts the player, so the
 * video stops.
 */
export function ExerciseDemoSheet({
  exercise,
  onClose,
}: {
  exercise: string | null
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (exercise && !dialog.open) dialog.showModal()
    if (!exercise && dialog.open) dialog.close()
  }, [exercise])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      aria-labelledby="exercise-demo-title"
      className="sheet m-0 mt-auto w-full max-w-none rounded-t-3xl bg-canvas p-0 text-ink backdrop:bg-zinc-950/40 backdrop:backdrop-blur-[2px] md:m-auto md:max-w-xl md:rounded-3xl"
    >
      {exercise && (
        <div className="max-h-[88dvh] overflow-y-auto px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 md:p-7">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-zinc-300 md:hidden" />
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <p className="text-xs text-zinc-500">How to do it</p>
              <h2
                id="exercise-demo-title"
                className="mt-0.5 text-xl font-semibold tracking-tight"
              >
                {exercise}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="grid size-9 shrink-0 place-items-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-200/70 hover:text-zinc-900 active:scale-95"
            >
              <XIcon size={18} />
            </button>
          </div>
          <ExerciseDemo exercise={exercise} />
        </div>
      )}
    </dialog>
  )
}
