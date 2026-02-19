//import { RichTextEditor } from "components/richText/RichTextEditor"
import { useUser } from "../../contexts/UserContext"
import { doc, getFirestore, setDoc } from "firebase/firestore"
import { useQuarterId } from "../../hooks/UseQuarterId"
import { useStudentId } from "../../hooks/UseStudentId"
import { useDocumentData } from "react-firebase-hooks/firestore"
import DiscreteRadioButtons from "../DiscreteButton"
import { useContext, useEffect, useRef, useState } from "react"
import { FaCompress, FaExpand } from "react-icons/fa"
import { PreviousNextButtons } from "../PreviousNextButtons"
import { PepTeacherContext } from "../ExamPrepTeacherContext"
import { Link, useParams } from "react-router-dom"
import Swal from "sweetalert2"
import {BlockMath, InlineMath} from 'react-katex'

export const FinalPep = () => {
  const scrollToRef = useRef(null)

  const studentId = useStudentId()
  const qtrId = useQuarterId()
  const userId = useUser().uid
  const examId = "final"

  const {
    signupsData,
    slotsData,
    classData,
    isPepTeacherContextLoading
  } = useContext(PepTeacherContext)

  const db = getFirestore();

  const taScoresPath = `pep/${qtrId}/${examId}/scores/${studentId}`
  const taNotesPath = `pep/${qtrId}/${examId}/ta-notes/${studentId}`

  const [taScores, taScoresLoading, taScoresError] = useDocumentData(doc(db, taScoresPath));

  const [fullScreenState, setFullScreenState] = useState(null)

  useEffect(() => {
    if (fullScreenState === 'minimized') {
      console.log("scrolling to ref")
      scrollToRef.current.scrollIntoView()
    }
  }, [fullScreenState])

  if (isPepTeacherContextLoading || taScoresLoading) {
    return <></>;
  }

  if (taScoresError) {
    return <>Error</>
  }

  
  const fullName = parseName(studentData)
  const firstName = fullName.split(' ')[0]

  const slotId = signupsData[studentId]
  const slotData = slotsData[slotId]

  const isFullScreenStudentWork = fullScreenState == 'full'

  const fullScreenQuestion = <>The Negative Binomial counts the number of experiments until r successes where p is the probability of success on any experiment. Given 100 data points, estimate p, assuming that r = 5. Recall if <InlineMath>{String.raw`X \sim \text{NegBin}(r,p)`}</InlineMath>:<BlockMath>{String.raw`
    P(X=x) = \binom{x-1}{r-1} p^r (1-p)^{x-r}`}</BlockMath></>



  return <>
    <div style={{ display: isFullScreenStudentWork ? 'none' : 'block' }}>
      <h1>{fullName}</h1>
      <h4>{studentData?.email}</h4>
      <MeetingInfo slotData={slotData} />

      <hr />

      <h3>Intro (1 min)</h3>
      <ul>
        <li>Hi you must be <b>{firstName}</b>, my name is _____. I am one of the TAs in CS109. 😊</li>
        <li>Welcome to pep.<br />I am going to ask you a few questions to help gauge where you are so you can get a sense of areas worth focusing on when studying</li>
        <li>We only get 15 mins so let's jump right in. The exam is cumulative, but as you can imagine we only get to cover a subset of topics today.</li>
      </ul>
      <hr />

      <h3 ref={scrollToRef}>Review Solution (1 min)</h3>


      <p>A while ago, when you were working on PSet6 you came up with this solution. To warm us up, why don't you read over your work and walk me through what you did (and why).</p>


      <b>Question:</b>
      <div className="alert alert-primary mb-2">{fullScreenQuestion}

      </div>

    </div>

    <button className="btn btn-secondary btn-small" onClick={() => setFullScreenState(isFullScreenStudentWork ? 'minimized' : 'full')}>
      {isFullScreenStudentWork ? <FaCompress /> : <FaExpand />}
    </button><br />

    <StudentAssnWork
      fullScreen={isFullScreenStudentWork}
    />

    <div style={{ display: isFullScreenStudentWork ? 'none' : 'block' }}>


      <DiscreteRadioButtons
        dbDocData={taScores}
        dbDocPath={taScoresPath}
        docKey="reviewTiredBaby"
      />
      <hr />

      <h3>Transfer (4 min)</h3>
      <p>Fantastic <b>{firstName}</b>. Now we are going to practice formalizing a more complex inference problem. This one is about Photon Counting CT Scans. Just as some interesting background Photon-counting CT (Computed Tomography) is thought to be one of the most significant technological advancements in body imaging in decades and a ton of the math happened here at Stanford. The second Photon-Counting CT machine in the US was installed at Stanford only last year.
      </p>

      <p>Also this problem is new and was initially planned to be an exam problem!</p>

      <div className="alert alert-primary">

        {/* You are in the middle of a Photon-counting CT scan. */}
        Your goal is to identify the material at a particular location in a body.
        Based on measurements taken so far you have a belief distribution over the material at the location (M): <br />
        P(M = bone) = 0.7 <br />
        P(M = muscle) = 0.2 <br />
        P(M = fat) = 0.1 <br /> <br />

        You shoot photons at the material at a particular angle for one second and have a sensor which counts how many photons arrive on the other side.
        Regardless of the material, the number of photons that arrive in one second will be a poisson process. <br />

        - If the material is bone, the rate of photons arriving in one second is λ_bone = 18 <br />
        - If the material is muscle, the rate of photons arriving in one second is λ_muscle = 24 <br />
        - If the material is fat, the rate of photons arriving in one second is λ_fat = 25 <br />
        (As an aside: the values of λ are calculated based on a physics property called the Beer-Lambert law) <br /> <br />

        20 photons arrive in one second. What is your posterior belief that the material is bone?
      </div>

      <DiscreteRadioButtons
        dbDocData={taScores}
        dbDocPath={taScoresPath}
        docKey="catInference"
      />
      <hr />

      <h3>Meta (1 min)</h3>

      <p>What gives away that it is an inference problem?<br />
        How would you have approached this problem if the task was to find the probability that exactly 20 photons arrive? (aside to TA: LOTP questions tend to surprise folks). <br/>
        What would you do differently if it was a coding problem, and it asked for posterior probabilities for all materials? 
      </p>



      <DiscreteRadioButtons
        dbDocData={taScores}
        dbDocPath={taScoresPath}
        docKey="inference"
      />

      <hr />

      <h3>Information Theory (3 mins)</h3>


      <p>Entropy is interesting here, because in an adaptive CT test (like the one invented at Stanford), you should chose the next angle of photons so as to minimize your entropy in the belief of the material. Here are two versions of what an entropy question could look like for this CT test setup.</p>

      <b>Information Theory (Easy)</b><br />
      <div className="alert alert-primary">
        What is the entropy of your posterior belief in M? Let p_bone, p_water, p_tissue be the posteriors calculated after part (a).
      </div>

      <DiscreteRadioButtons
        dbDocData={taScores}
        dbDocPath={taScoresPath}
        docKey="catEntropyEasy"
      />

      <b>Information Theory (Hard)</b><br />
      <div className="alert alert-primary">
        Before you observed the number of photons arriving, what was the expected entropy in your posterior belief in M?
        Assume that the probability of getting more than 100 photons in 1 second is negligable. Hint: you will have to think through all possible values of the number of photons arriving.
      </div>

      <DiscreteRadioButtons
        dbDocData={taScores}
        dbDocPath={taScoresPath}
        docKey="catEntropyHard"
      />


      <hr />

      <h3>Logistic Regression (1 min)</h3>

      <div className="alert alert-primary">
       Suppose you fit a logistic regression model using gradient ascent (just like in pset 6). During training, you observe that over time all the values in your gradient list get really small. Provide a plausible explanation for what might be happening.
      </div>

        <DiscreteRadioButtons
        dbDocData={taScores}
        dbDocPath={taScoresPath}
        docKey="logRegression"
      />


      <hr />


      <h3>Outro (1 min)</h3>

      <p>Thank you so much <b>{firstName}</b>. That was fast paced. I appreciate you putting this extra time into getting ready.</p>

      <p>I am going to send you your personal exam prep summary by the end of the day.</p>

      <p>I have someone coming right now. Thank you so much and good luck getting ready for the final. The teaching team is rooting for you. </p>

      <PublishButton dbDocData={taScores} dbDocPath={taScoresPath} />


      <hr />
      <h3>Internal Insights (not seen by {firstName})</h3>
      {/* <RichTextEditor
        firebaseDocPath={taNotesPath}
        collaborative={true}
        editable={true}
        user={userId}
      /> */}

<hr/>

      <Link target="_blank" to={`/${qtrId}/pep/final/guide/${studentId}`}>{firstName}'s Guide</Link>
      <hr />
      <PreviousNextButtons />
    </div>
  </>
}

const MeetingInfo = ({ slotData }) => {
  if (!slotData) {
    return <></>
  }
  return <>

    <p>{slotData.date} at {slotData.time} in {slotData.location}<br />
      TA: {slotData.ta}</p>
    <hr />
  </>
}

const PublishButton = ({ dbDocData, dbDocPath }) => {
  const isPublished = dbDocData?.isPublished

  const onClick = () => {
    const newState = !isPublished

    if (newState == false) {
      Swal.fire({
        title: 'Are you sure?',
        text: "This will unpublish the guide and the student will no longer be able to see it.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, unpublish it!'
      }).then((result) => {
        if (result.isConfirmed) {
          setDoc(doc(getFirestore(), dbDocPath), { isPublished: newState }, { merge: true });
        }
      })
    } else {
      setDoc(doc(getFirestore(), dbDocPath), { isPublished: newState }, { merge: true });
    }
  }

  const text = isPublished ? 'Unpublish' : 'Publish' + ' Guide'
  return <>
    <button onClick={() => onClick()} className="btn btn-primary">{text}</button>
  </>
}


const StudentAssnWork = ({ fullScreen }) => {
  const student_work_placeholder = "[Placeholder - here is where student work can be inserted]"

  const editerOuterStyle = fullScreen ? {
    flex: 1,
    flexGrow: 1,
    height: '100px',
    display: 'flex',
    maxWidth: '100vw',
  } : {
    marginBottom: '20px',
    border: '1px solid #ccc',
    borderRadius: '5px',
    padding: '5px'
  }

  const innerStyle = fullScreen ? {
    maxWidth: 670,
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
  } : {}

  const outerStyle = fullScreen ? {
    display: 'flex',
    justifyContent: 'center',
    flexGrow: 1,
    height: 'calc(100vh - 100px)',

  } : {}

  return <div style={outerStyle}>
    <div style={innerStyle}>
      {fullScreen ? <><h3>{title}</h3><hr /></> : <b>Student answer:</b>}

      <div style={{ display: fullScreen ? 'block' : 'none' }}>
        <b>The question:</b>
        <div className="alert alert-primary mb-2">{question}

      </div>
        <b>Your answer:</b>
      </div>

      <div style={editerOuterStyle}>
        {student_work_placeholder}
      </div>
    </div>
  </div>
}

function toTitleCase(str) {
  return str.replace(
    /\w\S*/g,
    text => text.charAt(0).toUpperCase() + text.substring(1).toLowerCase()
  );
}

function parseName(studentData) {
  // names are written like this <FamilName>,<GivenName> <MiddleName>
  // we want to display them like <GivenName> <MiddleName> <FamilyName>
  if (!studentData) return ''
  const name = studentData.name
  const parts = name.split(',')
  if (parts.length === 1) return name
  const [familyName, givenName] = parts
  const givenParts = givenName.split(' ')
  const givenNameParts = givenParts.map(toTitleCase)
  return `${givenNameParts.join(' ')} ${familyName}`
}