# Coachbot

An AI coach that interviews a person about their training goals and generates a workout plan for them.

## People

**Trainee**:
The person who signs in and receives a Workout Plan made for them.
_Avoid_: User, client, athlete, member, trainer

**Coach**:
The AI agent that talks with the Trainee and proposes and changes their Workout Plan.
_Avoid_: Trainer, bot, assistant, agent

## Coaching

**Onboarding**:
The first conversation between the Coach and a new Trainee, which collects what the Coach needs to generate the first Workout Plan.
_Avoid_: Setup, intake, questionnaire

**Profile**:
The Trainee's saved Onboarding answers, such as their Goal, experience, available days, equipment and injuries; editing it does not change the Workout Plan by itself.
_Avoid_: Settings, account, intake form

**Goal**:
What the Trainee wants to achieve, in their own words; any goal is allowed, not a fixed list.
_Avoid_: Objective, target, program type

**Workout Plan**:
The training program the Coach proposes for one Trainee, covering its length, exercises, sets, reps and rest; the Trainee can change any part of it.
_Avoid_: Program, routine, schedule, workout

**Draft Plan**:
A Workout Plan the Coach has proposed that the Trainee has not yet accepted.
_Avoid_: Proposal, suggestion

**Active Plan**:
The one Workout Plan a Trainee has accepted and is currently following.
_Avoid_: Current plan, live plan

**Past Plan**:
A Workout Plan that was replaced by a newer Active Plan, kept read-only as history.
_Avoid_: Archived plan, old plan

**Plan Length**:
How many weeks a Workout Plan is meant to run, proposed by the Coach.
_Avoid_: Duration, cycle, block

**Session**:
One day of training within a Workout Plan, made up of Exercises with sets, reps and rest.
_Avoid_: Workout, day, routine

**Exercise**:
One named movement, such as bench press, that can appear in a Workout Plan; variants of the same name count as one Exercise.
_Avoid_: Move, lift, drill

**Exercise Library**:
Every Exercise the Coach has used so far, which grows whenever the Coach uses a new one.
_Avoid_: Catalogue, exercise database

**Exercise Demo**:
The video tutorial of an Exercise that Coachbot plays inside the app: the most-watched YouTube tutorial that clearly shows that Exercise, with the next best ones as alternatives.
_Avoid_: Exercise video, how-to clip
