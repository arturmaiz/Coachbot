// Tools the Coach is given when it calls the Claude API (see ADR 0001).

/**
 * Shows the Trainee an Exercise Demo inside the chat. The Coach only names
 * the Exercise: the server picks the video, so the model never chooses a URL
 * and a prompt injection cannot put another site in the app.
 * The client renders the tool call as a message with `demo` set.
 */
export const showExerciseDemoTool = {
  name: 'show_exercise_demo',
  description:
    "Show the Trainee a video tutorial of one Exercise, played inside the app. Use it when the Trainee says they don't know an Exercise, asks how to do it or about its form, or when you add an Exercise they are unlikely to know. Name the Exercise as it appears in the Workout Plan.",
  input_schema: {
    type: 'object',
    properties: {
      exercise: {
        type: 'string',
        description:
          "The Exercise's name in English, as in the Workout Plan, such as 'Romanian deadlift'.",
        minLength: 2,
        maxLength: 80,
      },
    },
    required: ['exercise'],
  },
} as const
