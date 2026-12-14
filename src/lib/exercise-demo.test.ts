import { describe, expect, it } from 'vitest'
import {
  embedUrl,
  isVideoId,
  parseDuration,
  pickDemoVideos,
  rejectReason,
  thumbnailUrl,
  titleMatch,
} from './exercise-demo'
import type { Candidate } from './exercise-demo'

let n = 0
function candidate(over: Partial<Candidate> = {}): Candidate {
  n += 1
  return {
    videoId: `vid${String(n).padStart(8, '0')}`,
    title: 'How To Romanian Deadlift With Perfect Form',
    channelTitle: 'Strength Lab',
    viewCount: 1_000_000,
    likeCount: 20_000,
    durationSeconds: 300,
    publishedAt: '2022-03-01T00:00:00Z',
    description: '',
    embeddable: true,
    isPublic: true,
    isLive: false,
    ...over,
  }
}

describe('pickDemoVideos', () => {
  it('puts the most-watched tutorial first', () => {
    const small = candidate({ viewCount: 40_000, likeCount: 900 })
    const huge = candidate({ viewCount: 9_000_000, likeCount: 150_000 })
    const mid = candidate({ viewCount: 700_000, likeCount: 12_000 })
    const picked = pickDemoVideos('Romanian deadlift', [small, huge, mid])
    expect(picked.map((v) => v.videoId)).toEqual([
      huge.videoId,
      mid.videoId,
      small.videoId,
    ])
  })

  it('ignores a viral video that is not about the Exercise', () => {
    const viral = candidate({
      title: 'Gym Fails Compilation 2024',
      viewCount: 80_000_000,
    })
    const tutorial = candidate()
    expect(pickDemoVideos('Romanian deadlift', [viral, tutorial])).toEqual([
      expect.objectContaining({ videoId: tutorial.videoId }),
    ])
  })

  it('keeps at most three videos and drops duplicates', () => {
    const a = candidate()
    const list = [a, a, candidate(), candidate(), candidate()]
    const picked = pickDemoVideos('Romanian deadlift', list)
    expect(picked).toHaveLength(3)
    expect(new Set(picked.map((v) => v.videoId)).size).toBe(3)
  })

  it('returns nothing when no candidate passes', () => {
    expect(
      pickDemoVideos('Romanian deadlift', [candidate({ embeddable: false })]),
    ).toEqual([])
  })
})

describe('rejectReason', () => {
  const ex = 'Romanian deadlift'
  it.each([
    [{ embeddable: false }, 'not-embeddable'],
    [{ isPublic: false }, 'not-embeddable'],
    [{ isLive: true }, 'not-embeddable'],
    [{ durationSeconds: 35 }, 'too-short'],
    [{ durationSeconds: 3600 }, 'too-long'],
    [{ title: 'Romanian deadlift #shorts' }, 'off-topic'],
    [{ description: 'quick tip #Shorts' }, 'off-topic'],
    [{ title: 'Romanian deadlift vs conventional deadlift' }, 'off-topic'],
    [{ title: 'How to do a perfect squat' }, 'wrong-exercise'],
    [{ viewCount: 5_000_000, likeCount: 300 }, 'low-likes'],
    [{ videoId: 'javascript:alert(1)' }, 'bad-id'],
  ] as const)('%o is rejected as %s', (over, reason) => {
    expect(rejectReason(ex, candidate(over))).toBe(reason)
  })

  it('accepts hidden like counts', () => {
    expect(rejectReason(ex, candidate({ likeCount: null }))).toBeNull()
  })
})

describe('titleMatch', () => {
  it('matches spelling variants of the movement', () => {
    expect(titleMatch('Pull-up', 'How to do a PULLUP properly')).toBe(1)
    expect(titleMatch('Cable triceps pushdown', 'Tricep Pushdown Form')).toBe(
      2 / 3,
    )
    expect(titleMatch('Walking lunge', 'Walking Lunges for Beginners')).toBe(1)
  })

  it('scores 0 when the movement word is missing', () => {
    expect(titleMatch('Barbell bench press', 'Barbell bench setup tips')).toBe(
      0,
    )
  })
})

describe('parseDuration', () => {
  it.each([
    ['PT4M13S', 253],
    ['PT1H2M', 3720],
    ['PT45S', 45],
    ['P1DT1S', 86401],
    ['nonsense', 0],
  ])('%s is %i seconds', (iso, seconds) => {
    expect(parseDuration(iso)).toBe(seconds)
  })
})

describe('URL builders', () => {
  it('build privacy-enhanced YouTube URLs from an ID', () => {
    expect(embedUrl('dQw4w9WgXcQ')).toBe(
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&playsinline=1&modestbranding=1&iv_load_policy=3',
    )
    expect(thumbnailUrl('dQw4w9WgXcQ')).toBe(
      'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
    )
  })

  it('refuse anything that is not a video ID', () => {
    for (const bad of [
      'https://evil.example/login',
      '../../x',
      'dQw4w9WgXcQ?x=1',
      '',
    ]) {
      expect(isVideoId(bad)).toBe(false)
      expect(() => embedUrl(bad)).toThrow()
      expect(() => thumbnailUrl(bad)).toThrow()
    }
  })
})
