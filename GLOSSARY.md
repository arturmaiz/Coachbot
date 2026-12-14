# Coachbot

An AI coach that interviews a person about their training goals and generates a workout plan for them.

## People

**Trainee**:
The person who signs in and receives a Workout Plan made for them.
_Avoid_: User, client, athlete, member

**Trainer**:
A fitness professional who manages Workout Plans for several Clients. Not part of the POC.
_Avoid_: Coach (reserved for the agent)

**Client**:
A Trainee whose Workout Plans are managed by a Trainer. Not part of the POC.
_Avoid_: Customer

**Coach**:
The AI agent that talks with the Trainee and generates their Workout Plan.
_Avoid_: Bot, assistant, AI trainer

## Coaching

**Onboarding**:
The first conversation between the Coach and a new Trainee, which collects what the Coach needs to generate the first Workout Plan.
_Avoid_: Setup, intake, questionnaire

**Goal**:
What the Trainee wants to achieve, in their own words; any goal is allowed, not a fixed list.
_Avoid_: Objective, target, program type

**Workout Plan**:
The training program the Coach generates for one Trainee.
_Avoid_: Program, routine, schedule
