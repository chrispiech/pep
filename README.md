## Personalized Exam Prep (PEP)

This is the companion repository to the paper:

Kelly Cochran and Chris Piech. 2026. __Personalized Exam Prep (PEP): Scaling
No-Stakes, No-LLM Dialogue-Based Assessments in a Large CS Course.__
In _Proceedings of the 57th ACM Technical Symposium on Computer Science
Education (SIGCSE TS 2026)._
https://doi.org/10.1145/3770762.3772663

__Note__: While this repository reflects the state of PEP at time of paper submission, we are always improving PEP :) We've made some minor helpful tweaks to the UI that you might be interested in if you want to implement PEP in your class -- feel free to reach out if you're interested in the latest version!

- Most up-to-date email for Kelly (graduated): kelly [dot] cochran 36 [at] gmail [dot] com
- Contacting Chris: see https://web.stanford.edu/~cpiech/bio/index.html


---

### What Is PEP?

PEP is a framework for scaling up dialogue-based assessments, making them feasible in typically-large undergraduate computer science courses, such as Stanford's CS109.

The PEP framework handles as much of the logistics of dialogue-based assessment as possible -- from scheduling the student-teacher meetings to recording scores and managing dissemination of the outcomes of the assessments back to students.

Critically, PEP is unique in that it combines dialogue-based assessment with student-centered support, in the context of helping students to prepare for an upcoming written exam -- for full details, check out the paper linked above.

---

### What are the PEP framework components?

Below is a high-level description of each of the pieces of the React app implemented in this repository. These roughly correspond to one directory each inside `src/`.

#### 1. Sign Ups

The first step in implementing dialogue-based assessments at scale is scheduling individual meetings between students and TAs/instructors. This repository implements a student-view sign-up page and demonstrates how a firebase backend, as an example, can be used to record student sign-ups and handle first-come, first-served logic for students to choose times from TA/instructor availability.

#### 2. Assessment Script & Score Recording (TeacherView)

During a dialogue-based assessment, the TA/instructor needs to follow a pre-determined path through the agenda for the assessment, potentially in a way that is so specific that they can literally follow a script of what to say when. Simultaneously, they need to keep a record of the student's performance during the session, ideally in the least obtrusive way possible. We developed a combined teacher interface to meet both of these needs in one page. Like the sign ups, this standalone version of the app demonstrates how to hook this code up to a firebase backend as an example.

#### 3. Dissemination of Results to Students (StudentView)

In the context of PEP, we provided students with qualitative feedback post-assessment in the form of a "personalized study guide" meant to support students as they prepared for an upcoming follow-up written exam. The guide is personalized in that the rich natural language study suggetions each student sees are conditioned on the TA-recorded scores during the assessment. This portion of the code implements that post-assessment study-guide student view.

#### Walkthrough of using the app in whole

1. Update the CSV files in `data/[example quarter ID]` to list out TA availability and TA emails.
2. Run `python pyscripts/upload_timeslots.py` to upload TA availability into timeslots in Firebase.
3. Login to the app as a student in the browser
First, login as a student and sign up for a PEP session. (You will need to run `` to populate the sessions.) Second, from a TA/instructor/admin login, "score" the student by selecting that student's name from the TA view page, and then hit "Publish Guide" at the end of the TA script view. After you've done that, at the student's signup page, there will be a button to view the personalized study guide.

---

### How To Run This App

PEP is a React app that relies on Node (version 20+), Bootstrap, and Google Firebase (as an example backend). Some of this explanation is for those who are new-ish to React apps (like Kelly was).

#### Installation

To get started, you'll need to clone this repo and run `npm install`:

```
git clone https://github.com/chrispiech/pep.git
cd pep
npm install --legacy-peer-deps
```

Note the flag `--legacy-peer-deps`.

This will do the equivalent of what `conda` does for you in Python, installing the needed packages with the needed versions. `package.json` contains a list of everything that will get installed.

Then, to actually get the app running in dev mode:

```
npm run dev
```

---

### Backend - Firebase

You will need to set up your own backend database for the app to have its full functionality. Firebase is a nice option if you are new to this, since you don't need to set up your own server to use Firebase.

This standalone version of PEP was implemented to work with a local emulator of Firebase using Vite, to make testing and demos easier.

To run a local Firebase emulator to demo this app:

```
firebase init  # then choose "Emulator"
firebase emulators:start --only firestore,auth --project pep-standalone  # leave this running in the background
```

To use your own Firebase, one place in the codebase you would definitely need to change is:
`src/upload_py_scripts/dummy_firebase_key.json`

You can also replace the Firebase-specific code with API calls to another database.

---

### User Authentication - Google Auth

This app uses Google authentication to keep track of users (students and TAs/instructors), but you can swap that out for your institution-specific login or other methods.

Firebase critically keeps track of all users and can keep track of which users should have admin privileges (for TA views in the app). To make a user an admin, you can directly edit the "role" attribute in Firebase (i.e. through the browser UI).

