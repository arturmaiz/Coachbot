// Picks the Exercise Demo videos for an Exercise, and builds the only URLs the
// app is allowed to show them from. Pure functions: no fetching here, so the
// ranking can be tested without YouTube.

/** A YouTube video ID is always 11 characters from this alphabet. */
const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/

export function isVideoId(value: unknown): value is string {
  return typeof value === 'string' && VIDEO_ID.test(value)
}

export type DemoVideo = {
  videoId: string
  title: string
  channelTitle: string
  viewCount: number
  likeCount: number | null
  durationSeconds: number
  publishedAt: string
}

export type DemoResult =
  | { status: 'found'; exercise: string; videos: Array<DemoVideo> }
  | { status: 'not-found'; exercise: string }
  | { status: 'unavailable'; exercise: string }

/** What the YouTube Data API tells us about one search result. */
export type Candidate = DemoVideo & {
  description: string
  embeddable: boolean
  isPublic: boolean
  isLive: boolean
}

export const MIN_SECONDS = 60
export const MAX_SECONDS = 20 * 60
/** Below this many likes per view, the views are probably not real interest. */
export const MIN_LIKE_RATIO = 0.002
/** At least this share of the Exercise's words must appear in the title. */
export const MIN_TITLE_MATCH = 0.6
export const MAX_VIDEOS = 3

const OFF_TOPIC =
  /#shorts?\b|\bfails?\b|\bfunny\b|\bprank|\breact(ion|s)?\b|\bmeme|\bcompilation\b|\bchallenge\b|\bvs\.?\s|\bversus\b|\bparody\b/i

/** Lower-case words with plural "s" dropped, so "Triceps" matches "tricep". */
function words(text: string): Array<string> {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean)
    .map((w) => (w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w))
}

/** "Pull-up", "pull up" and "PULLUP" all become "pullup". */
function squash(text: string) {
  return words(text).join('')
}

export function normalizeExercise(name: string) {
  return words(name).join(' ')
}

/**
 * How well a title names the Exercise, from 0 to 1. The last word of an
 * Exercise is usually the movement itself (press, row, squat), so a title
 * without it scores 0 even if the other words match.
 */
export function titleMatch(exercise: string, title: string) {
  const want = words(exercise)
  if (want.length === 0) return 0
  const have = squash(title)
  if (!have.includes(want[want.length - 1])) return 0
  return want.filter((w) => have.includes(w)).length / want.length
}

export function rejectReason(exercise: string, c: Candidate): string | null {
  if (!isVideoId(c.videoId)) return 'bad-id'
  if (!c.embeddable || !c.isPublic || c.isLive) return 'not-embeddable'
  if (c.durationSeconds < MIN_SECONDS) return 'too-short'
  if (c.durationSeconds > MAX_SECONDS) return 'too-long'
  if (OFF_TOPIC.test(c.title) || /#shorts?\b/i.test(c.description)) {
    return 'off-topic'
  }
  if (titleMatch(exercise, c.title) < MIN_TITLE_MATCH) return 'wrong-exercise'
  if (c.likeCount !== null && c.viewCount > 10_000) {
    if (c.likeCount / c.viewCount < MIN_LIKE_RATIO) return 'low-likes'
  }
  return null
}

/**
 * The Exercise Demo rule: among tutorials that really show this Exercise,
 * the most-watched comes first. YouTube's own relevance ranking chose the
 * candidates, so here views decide the order.
 */
export function pickDemoVideos(
  exercise: string,
  candidates: Array<Candidate>,
): Array<DemoVideo> {
  const seen = new Set<string>()
  return candidates
    .filter((c) => rejectReason(exercise, c) === null)
    .filter((c) => !seen.has(c.videoId) && Boolean(seen.add(c.videoId)))
    .sort((a, b) => b.viewCount - a.viewCount)
    .slice(0, MAX_VIDEOS)
    .map((c) => ({
      videoId: c.videoId,
      title: c.title,
      channelTitle: c.channelTitle,
      viewCount: c.viewCount,
      likeCount: c.likeCount,
      durationSeconds: c.durationSeconds,
      publishedAt: c.publishedAt,
    }))
}

/** ISO 8601 durations as YouTube sends them, such as "PT1H4M13S". */
export function parseDuration(iso: string): number {
  const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso)
  if (!m) return 0
  const [, d = '0', h = '0', min = '0', s = '0'] = m
  return ((+d * 24 + +h) * 60 + +min) * 60 + +s
}

// The two URL builders below are the only way a video reaches the page. They
// take an ID, never a URL, and refuse anything that is not an ID, so nothing
// the Coach or a Trainee writes can put another site inside the app.

export function embedUrl(videoId: string, { autoplay = false } = {}) {
  if (!isVideoId(videoId)) throw new Error('Not a YouTube video ID')
  const params = new URLSearchParams({
    rel: '0',
    playsinline: '1',
    modestbranding: '1',
    iv_load_policy: '3',
    ...(autoplay ? { autoplay: '1' } : {}),
  })
  return `https://www.youtube-nocookie.com/embed/${videoId}?${params}`
}

export function thumbnailUrl(videoId: string) {
  if (!isVideoId(videoId)) throw new Error('Not a YouTube video ID')
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
}

export function formatCount(n: number) {
  return new Intl.NumberFormat('en', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(n)
}

export function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = String(seconds % 60).padStart(2, '0')
  return `${m}:${s}`
}
