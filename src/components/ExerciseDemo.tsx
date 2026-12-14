import { useState } from 'react'
import {
  ArrowClockwiseIcon,
  ArrowSquareOutIcon,
  PlayIcon,
  ThumbsUpIcon,
  VideoCameraSlashIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react'
import {
  embedUrl,
  formatCount,
  formatDuration,
  thumbnailUrl,
} from '#/lib/exercise-demo'
import type { DemoVideo } from '#/lib/exercise-demo'
import { useExerciseDemo } from '#/lib/use-exercise-demo'

/**
 * The Exercise Demo for one Exercise: the most-watched YouTube tutorial,
 * played inside Coachbot, with the next best ones one tap away.
 */
export function ExerciseDemo({ exercise }: { exercise: string }) {
  const [state, retry] = useExerciseDemo(exercise)

  if (state.status === 'loading') return <DemoSkeleton />
  if (state.status === 'found') {
    return <DemoPlayer exercise={exercise} videos={state.videos} />
  }
  return (
    <DemoProblem
      exercise={exercise}
      kind={state.status}
      onRetry={state.status === 'unavailable' ? retry : undefined}
    />
  )
}

function DemoPlayer({
  exercise,
  videos,
}: {
  exercise: string
  videos: Array<DemoVideo>
}) {
  const [selected, setSelected] = useState(0)
  const [playing, setPlaying] = useState(false)
  const video = videos[selected]

  return (
    <div className="flex flex-col gap-4">
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-zinc-900 shadow-[0_0_0_1px_rgba(24,24,27,0.08),0_16px_32px_-20px_rgba(24,24,27,0.45)]">
        {playing ? (
          <iframe
            key={video.videoId}
            src={embedUrl(video.videoId, { autoplay: true })}
            title={`${exercise}: ${video.title}`}
            className="absolute inset-0 size-full border-0"
            // No allow-top-navigation: the player can never move the Trainee
            // out of Coachbot. allow-same-origin here is YouTube's own origin.
            sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            // YouTube refuses to play embeds that send no referrer.
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="group absolute inset-0 text-left"
            aria-label={`Play ${video.title}`}
          >
            <img
              src={thumbnailUrl(video.videoId)}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:scale-[1.02]"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-zinc-950/70 via-zinc-950/10 to-zinc-950/0" />
            <span className="absolute left-3 top-3 rounded-full bg-zinc-950/60 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
              {selected === 0
                ? 'Most watched'
                : `No. ${selected + 1} most watched`}
            </span>
            <span className="absolute inset-0 grid place-items-center">
              <span className="grid size-16 place-items-center rounded-full bg-white/95 text-zinc-900 shadow-[0_8px_24px_-8px_rgba(9,9,11,0.5)] transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
                <PlayIcon
                  size={26}
                  weight="fill"
                  className="translate-x-[1px]"
                />
              </span>
            </span>
            <span className="absolute bottom-3 right-3 rounded-md bg-zinc-950/75 px-1.5 py-0.5 font-mono text-xs text-white">
              {formatDuration(video.durationSeconds)}
            </span>
          </button>
        )}
      </div>

      <div>
        <p className="line-clamp-2 text-[15px] font-medium leading-snug text-zinc-900">
          {video.title}
        </p>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-500">
          <span>{video.channelTitle}</span>
          <span className="font-mono text-[13px] text-zinc-700">
            {formatCount(video.viewCount)} views
          </span>
          {video.likeCount !== null && (
            <span className="flex items-center gap-1 font-mono text-[13px]">
              <ThumbsUpIcon size={14} />
              {formatCount(video.likeCount)}
            </span>
          )}
        </p>
      </div>

      {videos.length > 1 && (
        <div className="border-t border-zinc-200 pt-3">
          <p className="text-xs text-zinc-500">More top tutorials</p>
          <ul className="mt-2 grid gap-1">
            {videos.map((v, i) =>
              i === selected ? null : (
                <li key={v.videoId}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelected(i)
                      setPlaying(false)
                    }}
                    className="grid w-full grid-cols-[112px_minmax(0,1fr)] items-center gap-3 rounded-xl p-1.5 text-left transition-colors hover:bg-zinc-100 active:scale-[0.99]"
                  >
                    <span className="relative aspect-video overflow-hidden rounded-lg bg-zinc-200">
                      <img
                        src={thumbnailUrl(v.videoId)}
                        alt=""
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 size-full object-cover"
                      />
                      <span className="absolute bottom-1 right-1 rounded bg-zinc-950/75 px-1 font-mono text-[10px] text-white">
                        {formatDuration(v.durationSeconds)}
                      </span>
                    </span>
                    <span className="min-w-0">
                      <span className="line-clamp-2 text-sm leading-snug text-zinc-800">
                        {v.title}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-zinc-500">
                        <span className="font-mono">
                          {formatCount(v.viewCount)} views
                        </span>
                        {' · '}
                        {v.channelTitle}
                      </span>
                    </span>
                  </button>
                </li>
              ),
            )}
          </ul>
        </div>
      )}
    </div>
  )
}

function DemoSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-live="polite">
      <span className="sr-only">Finding the most-watched tutorial</span>
      <div className="shimmer aspect-video rounded-2xl" />
      <div className="grid gap-2">
        <div className="shimmer h-4 w-4/5 rounded-md" />
        <div className="shimmer h-3.5 w-2/5 rounded-md" />
      </div>
    </div>
  )
}

function youTubeSearchUrl(exercise: string) {
  const q = encodeURIComponent(`how to ${exercise} proper form`)
  return `https://www.youtube.com/results?search_query=${q}`
}

function DemoProblem({
  exercise,
  kind,
  onRetry,
}: {
  exercise: string
  kind: 'not-found' | 'unavailable'
  onRetry?: () => void
}) {
  const Icon = kind === 'not-found' ? VideoCameraSlashIcon : WarningCircleIcon
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-dashed border-zinc-300 p-5">
      <Icon size={24} className="text-zinc-400" />
      <div>
        <p className="text-[15px] font-medium text-zinc-900">
          {kind === 'not-found'
            ? 'No tutorial passed our checks yet'
            : 'Videos could not load right now'}
        </p>
        <p className="mt-1 max-w-[46ch] text-sm leading-relaxed text-zinc-500">
          {kind === 'not-found'
            ? `None of the popular videos for ${exercise} were a clear, embeddable form tutorial.`
            : `Something went wrong while looking up ${exercise}. Your plan is not affected.`}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-3.5 py-2 text-sm font-medium text-white transition-transform active:scale-[0.98]"
          >
            <ArrowClockwiseIcon size={16} />
            Try again
          </button>
        )}
        <a
          href={youTubeSearchUrl(exercise)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-2 text-sm font-medium text-zinc-900 shadow-[0_0_0_1px_rgba(24,24,27,0.12)] transition-transform active:scale-[0.98]"
        >
          Search on YouTube
          <ArrowSquareOutIcon size={16} />
        </a>
      </div>
    </div>
  )
}
