## Personalized Exam Prep (PEP)

This is the companion repository to the paper:

Kelly Cochran and Chris Piech. 2026. __Personalized Exam Prep (PEP): Scaling
No-Stakes, No-LLM Dialogue-Based Assessments in a Large CS Course.__
In _Proceedings of the 57th ACM Technical Symposium on Computer Science
Education (SIGCSE TS 2026)._
https://doi.org/10.1145/3770762.3772663

---

### What Is PEP?

We developed PEP as a framework to scale up dialogue-based assessments so that they are feasible in typically-large undergraduate computer science courses, such as Stanford's CS109.

The PEP framework handles as much of the logistics as possible for this task -- from scheduling the student-teacher meetings to recording scores and managing dissemination of the outcomes of the assessments back to students.

Critically, PEP is unique in that it combines student-centered support with dialogue-based assessment -- for full details, check out the paper linked above.

---

### What are The PEP framework components?

Below is a high-level description of each of the pieces of the React app that are implemented in this repository. These roughly correspond to one directory each inside `src/`.

#### 1. Sign Ups

The first step in implementing dialogue-based assessments at scale is scheduling individual meetings between students and TAs/instructors. This repository implements a student-view sign-up page and demonstrates how a firebase backend, as an example, can be used to record student sign-ups and handle first-come, first-served logic for students to choose times from TA/instructor availability.

#### 2. Assessment Script & Score Recording (TeacherView)

During a dialogue-based assessment, the TA/instructor needs to follow a pre-determined path through the agenda for the assessment, potentially in a way that is so specific that they can literally follow a script of what to say when. Simultaneously, they need to keep a record of the student's performance during the session, ideally in the least obtrusive way possible. We developed a combined teacher interface to meet both of these needs in one page. Like the sign ups, this standalone version of the app demonstrates how to hook this code up to a firebase backend as an example.

#### 3. Dissemination of Results to Students (StudentView)

In the context of PEP, we provided students with qualitative feedback post-assessment in the form of a "personalized study guide" meant to support students as they prepared for an upcoming follow-up written exam. The guide is personalized in that the rich natural language study suggetions each student sees are conditioned on the TA-recorded scores during the assessment. This portion of the code implements that post-assessment study-guide student view.

##### To access all these pages within the app

First, login as a student and sign up for a PEP session. (You will need to run `upload_py_scripts/upload_timeslots.py` to populate the sessions.) Second, from a TA/instructor/admin login, "score" the student by selecting that student's name from the TA view page, and then hit "Publish Guide" at the end of the TA script view. After you've done that, at the student's signup page, there will be a button to view the personalized study guide.

---

### Dependencies

See `package.json`. At a high level, this app uses:

- Node version 20+
- React
- Bootstrap
- Firebase (as an example backend)

---

### Installation

This is a non-exhaustive list of commands that are needed to run the app:

```
git clone [...]
cd pep
npm install --legacy-peer-deps
npm run dev
```

---

### Getting Started - Backend

You will need to set up your own backend database for the app to have its full functionality. This standalone version of the app was implemented to run using a local emulator of a Firebase app using Vite, to make testing and demos easier.

To use your own Firebase, one place in the codebase you would definitely need to change is:
`src/upload_py_scripts/dummy_firebase_key.json`

This is a non-exhaustive list commands needed to run a local Firebase emulator to demo this repo:
```
firebase init  # then choose "Emulator"
firebase emulators:start --only firestore,auth --project pep-standalone
```

