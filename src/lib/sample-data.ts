// Sample data for the UI preview. Replaced by Supabase data in later issues.

export type ExerciseEntry = {
  exercise: string
  muscles: string
  sets: number
  reps: string
  restSeconds: number
  note?: string
}

export type Session = {
  name: string
  focus: string
  minutes: number
  exercises: Array<ExerciseEntry>
}

export type WorkoutPlan = {
  id: string
  goal: string
  planLengthWeeks: number
  startedOn: string
  endsOn: string
  sessions: Array<Session>
}

export const trainee = {
  name: 'Daniela Okafor',
  email: 'daniela.okafor@fastmail.com',
}

export const profile: Array<{ label: string; value: string }> = [
  {
    label: 'Goal',
    value: 'Build visible upper-body muscle and drop about 4 kg before August',
  },
  { label: 'Experience', value: 'Trained on and off for 2 years' },
  { label: 'Training days per week', value: '4' },
  { label: 'Session length', value: '55 minutes' },
  {
    label: 'Equipment',
    value: 'Full commercial gym: barbells, dumbbells, cables, machines',
  },
  {
    label: 'Injuries or pain',
    value: 'Left shoulder pinches on heavy overhead pressing',
  },
  { label: 'Likes', value: 'Pull-ups, Romanian deadlifts' },
  { label: 'Dislikes', value: 'Long treadmill sessions' },
]

export const draftPlan: WorkoutPlan = {
  id: 'plan-3',
  goal: 'Build upper-body muscle and lose about 4 kg',
  planLengthWeeks: 6,
  startedOn: '15 Dec',
  endsOn: '25 Jan',
  sessions: [
    {
      name: 'Upper A',
      focus: 'Chest and back',
      minutes: 55,
      exercises: [
        { exercise: 'Barbell bench press', muscles: 'Chest, triceps', sets: 4, reps: '6-8', restSeconds: 150 },
        { exercise: 'Chest-supported row', muscles: 'Upper back', sets: 4, reps: '8-10', restSeconds: 120 },
        {
          exercise: 'Landmine press',
          muscles: 'Shoulders, chest',
          sets: 3,
          reps: '10-12',
          restSeconds: 90,
          note: 'Instead of overhead press, easier on your left shoulder',
        },
        { exercise: 'Lat pulldown', muscles: 'Lats', sets: 3, reps: '10-12', restSeconds: 90 },
        { exercise: 'Cable triceps pushdown', muscles: 'Triceps', sets: 3, reps: '12-15', restSeconds: 60 },
      ],
    },
    {
      name: 'Lower A',
      focus: 'Quads and glutes',
      minutes: 50,
      exercises: [
        { exercise: 'Back squat', muscles: 'Quads, glutes', sets: 4, reps: '6-8', restSeconds: 150 },
        { exercise: 'Romanian deadlift', muscles: 'Hamstrings, glutes', sets: 3, reps: '8-10', restSeconds: 120 },
        { exercise: 'Walking lunge', muscles: 'Quads, glutes', sets: 3, reps: '12 each leg', restSeconds: 90 },
        { exercise: 'Seated calf raise', muscles: 'Calves', sets: 3, reps: '15', restSeconds: 60 },
      ],
    },
    {
      name: 'Upper B',
      focus: 'Back and arms',
      minutes: 55,
      exercises: [
        { exercise: 'Pull-up', muscles: 'Lats, biceps', sets: 4, reps: '5-8', restSeconds: 150 },
        { exercise: 'Incline dumbbell press', muscles: 'Upper chest', sets: 3, reps: '8-10', restSeconds: 120 },
        { exercise: 'Seated cable row', muscles: 'Mid back', sets: 3, reps: '10-12', restSeconds: 90 },
        { exercise: 'Cable lateral raise', muscles: 'Side delts', sets: 3, reps: '12-15', restSeconds: 60 },
        { exercise: 'Incline dumbbell curl', muscles: 'Biceps', sets: 3, reps: '10-12', restSeconds: 60 },
      ],
    },
    {
      name: 'Lower B',
      focus: 'Hinge and conditioning',
      minutes: 45,
      exercises: [
        { exercise: 'Trap bar deadlift', muscles: 'Full lower body', sets: 4, reps: '5', restSeconds: 180 },
        { exercise: 'Bulgarian split squat', muscles: 'Quads, glutes', sets: 3, reps: '10 each leg', restSeconds: 90 },
        { exercise: 'Hanging knee raise', muscles: 'Core', sets: 3, reps: '12', restSeconds: 60 },
        { exercise: 'Rowing machine intervals', muscles: 'Conditioning', sets: 6, reps: '40 s hard / 80 s easy', restSeconds: 0 },
      ],
    },
  ],
}

export const pastPlans: Array<{
  id: string
  goal: string
  planLengthWeeks: number
  ran: string
  sessionsPerWeek: number
}> = [
  {
    id: 'plan-2',
    goal: 'Get back into a routine after the summer',
    planLengthWeeks: 5,
    ran: '6 Oct - 9 Nov',
    sessionsPerWeek: 3,
  },
  {
    id: 'plan-1',
    goal: 'Learn the main barbell lifts safely',
    planLengthWeeks: 4,
    ran: '1 Sep - 28 Sep',
    sessionsPerWeek: 3,
  },
]

export type ChatMessage = {
  from: 'coach' | 'trainee'
  text: string
  chips?: Array<string>
  /** An Exercise whose Exercise Demo the Coach shows under the text. */
  demo?: string
}

export const onboardingChat: Array<ChatMessage> = [
  {
    from: 'coach',
    text: "Hi Daniela, I'm your Coach. I'll ask a few short questions, then build a Workout Plan around your answers. First: what do you want to achieve?",
  },
  {
    from: 'trainee',
    text: 'I want my arms and shoulders to look bigger and lose a bit of the winter weight before my trip in August.',
  },
  {
    from: 'coach',
    text: "So your Goal is: build visible upper-body muscle and drop about 4 kg before August. Is that right?",
    chips: ['Yes, that is it', 'Not quite'],
  },
  { from: 'trainee', text: 'Yes, that is it' },
  {
    from: 'coach',
    text: 'Got it. Any injuries or pain I should plan around?',
  },
  {
    from: 'trainee',
    text: 'My left shoulder pinches when I press heavy overhead.',
  },
  {
    from: 'coach',
    text: "Thanks. I'll keep heavy overhead pressing out and use landmine presses instead. I have everything I need. Your Draft Plan is ready: 6 weeks, 4 Sessions a week.",
    chips: ['Show my Draft Plan', 'How do I do a Romanian deadlift?'],
  },
]
