//import { RichTextEditor } from "components/richText/RichTextEditor"
import { useUser } from "../../contexts/UserContext"
import { doc, getFirestore, setDoc } from "firebase/firestore"
import { useQuarterId } from "../../hooks/UseQuarterId"
import { useStudentId } from "../../hooks/UseStudentId"
import { useDocumentData, useDocumentDataOnce } from "react-firebase-hooks/firestore"
import DiscreteRadioButtons from "../DiscreteButton"
import { useContext, useEffect, useRef, useState } from "react"
import { FaCompress, FaExpand } from "react-icons/fa"
import { PythonHighlighter } from "../../components/syntaxHighlighter/PythonHighlighter"
import { PreviousNextButtons } from "../PreviousNextButtons"
import { PepTeacherContext } from "../ExamPrepTeacherContext"
import { Link, useParams } from "react-router-dom"
import Swal from "sweetalert2"


export const MidtermPep = () => {
  const scrollToRef = useRef(null)

  const studentId = useStudentId()
  const qtrId = useQuarterId()
  const userId = useUser().uid
  const examId = "midterm"

  const {
    signupsData,
    slotsData,
    usersById,
    isPepTeacherContextLoading
  } = useContext(PepTeacherContext)

  const db = getFirestore();

  const taScoresPath = `pep/${qtrId}/${examId}/scores/collection/${studentId}`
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

  //const studentData = getStudentData(classData, studentId)
  //const { usersById } = useContext(PepTeacherContext)
  //const studentData = usersById[studentId]

  const studentData = usersById[studentId]
  if (!studentData) return <>Student data not found</>

  const fullName = parseName(studentData)
  const firstName = fullName.split(' ')[0]

  const slotId = signupsData[studentId]
  const slotData = slotsData[slotId]

  const isFullScreenStudentWork = fullScreenState == 'full'

  

  return <>
    <div style={{ display: isFullScreenStudentWork ? 'none' : 'block' }}>
      <h1>{fullName}</h1>
      <h4>{studentData?.email}</h4>
      <MeetingInfo slotData={slotData} />

      <hr />

      <h3>Timeliness</h3>

      <p>Internal: Did they show up on time?</p>

      <DiscreteRadioButtons
        dbDocData={taScores}
        dbDocPath={taScoresPath}
        docKey="timeliness"
      />

      <h3>Intro (1 min)</h3>
      <ul>
        <li>Hi you must be <b>{firstName}</b>, my name is _____. I am one of the TAs in CS109. 😊</li>
        <li>Welcome to pep.<br />I am going to ask you a few questions to help gauge where you are.<br />Then I will make you a personalised study plan.</li>
        <li>Just so you know: the main goal of PEP is to get you ready for the midterm.</li>
        <li>We only get 15 mins so let's jump right in.</li>
        <li>{firstName}, why don't you start by telling me a little bit about yourself!</li>
      </ul>
      <hr />
      <h3>Warmup (2 min)</h3>
      <p><b>{firstName}</b>, Let's start with a problem. Here's a pencil and paper; walk me through how you would solve this problem</p>

      <p><b>Important</b> I want you to talk out loud as you are solving the problem! If you don't know a formula, that is fine, just tell me the one you are thinking of.</p>

      <div className="alert alert-primary mb-2">What is the probability that this function returns <b>True</b>

      </div>


      <PythonHighlighter code={`def warmup():
 coin_1 = coin_flip(0.6)    # returns 'Heads' with prob 0.6
 coin_2 = coin_flip(0.4)    # returns 'Heads' with prob 0.4
 return coin_1 == 'Heads' or coin_2 == 'Heads'`} fontSize={14} />

      <DiscreteRadioButtons
        dbDocData={taScores}
        dbDocPath={taScoresPath}
        docKey="warmupQuestion"
      />
      <hr />


      <h3 ref={scrollToRef}>Review Solution (1 min)</h3>

      <ReviewSolutionIntro 
        firstName={firstName}
      />

      

      <div className="alert alert-primary mb-2">A flight has <b>280 seats</b>.<br />
        The airline sells <b>340 tickets</b> for that same flight.<br />
        Each passenger shows up for the flight with <b>probability 0.85</b><br />
        What is the probability there <b>are enough seats</b> for the passengers who show up?

      </div> 

    </div>

    <button className="btn btn-secondary btn-small" onClick={() => setFullScreenState(isFullScreenStudentWork ? 'minimized' : 'full')}>
        {isFullScreenStudentWork ? <FaCompress /> : <FaExpand />}
      </button><br />

    <StudentAssnWork
      fullScreen={isFullScreenStudentWork}
    />

    <div  style={{ display: isFullScreenStudentWork ? 'none' : 'block' }}>

      <DiscreteRadioButtons
        dbDocData={taScores}
        dbDocPath={taScoresPath}
        docKey="reviewSolution"
      />
      <hr />


      <h3>Gaussian Approx (2 min)</h3>
      <p>Fantastic <b>{firstName}</b>. I am going to add a few twists. First! Lets use a Gaussian approximation.</p>

      <div className="alert alert-primary">
        For faster computation, you want to approximate your random variable for the number of people who show up as a Gaussian. What is the mean of the approximating Gaussian? (if you are really ahead on time: walk me through the remaining steps to approximate the probability that there are enough seats)</div>

      <DiscreteRadioButtons
        dbDocData={taScores}
        dbDocPath={taScoresPath}
        docKey="gaussianApprox"
      />
      <hr />


      <h3>Bayesian Inference (3 min)</h3>

      <p>
       *gesture to the last problem on the handout*
       </p>

      <p><b>{firstName}</b> this is the last one. This is meant to be hard. Give it your best, but don’t worry if you find it difficult right now.</p>

      <p><b>Important</b> Today all that I we care about is that you can set up the problem. You don't have to solve it.</p>

      <div className="alert alert-warning"><b>Note for TA</b> I imagine in about 5-10% of cases you will need to skip this problem. I believe that will mostly be for students who really struggled with Warmup or Review Solution. In that case I defer to your good judgement. Focus more on their questions and a pep talk (though even in that case it might be nice to show them the hard problem). You may show them how to solve the problem. </div>

      <DiscreteRadioButtons
        dbDocData={taScores}
        dbDocPath={taScoresPath}
        docKey="inference"
      />

      <hr />

      <h3>Outro (1 min)</h3>

      <p>Thank you so much <b>{firstName}</b>. That was fast paced. I appreciate you putting this extra time into getting ready.</p>
  
      
      <p>I have someone coming right now. Thank you so much and good luck getting ready for the midterm. The teaching team is rooting for you. </p>

      <PublishButton dbDocData={taScores} dbDocPath={taScoresPath}/>


      <hr/>
      <h3>Internal Insights (not seen by {firstName})</h3>
      {/* <RichTextEditor
        firebaseDocPath={taNotesPath}
        collaborative={true}
        editable={true}
        user={userId}
      /> */}

      <Link target="_blank" to = {`/${qtrId}/midterm/guide/${studentId}`}>{firstName}'s Guide</Link>
      <hr/>
      <PreviousNextButtons />
    </div>
  </>
}



const MeetingInfo = ({ slotData }) => {

  if (!slotData) {
    return <></>
  }
  return <>
    
      <p>{slotData.date} at {slotData.time} in {slotData.location}<br/>
      TA: {slotData.ta}</p>
      <hr />
  </>
}

const PublishButton = ({ dbDocData, dbDocPath }) => {
  const isPublished = dbDocData?.isPublished

  const onClick = () => {
    const newState = !isPublished

    if(newState == false) {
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
  <button onClick={() => onClick()}className="btn btn-primary">{text}</button>
  </>
}

const ReviewSolutionIntro = ({ firstName }) => {
  return <p><b>{firstName}</b>, Here is a problem that you solved on one of your psets. To get us started, walk me through your solution:
    </p>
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
      {fullScreen ? <><h3>Airlines and Overselling Flights</h3><hr /></> : <b>Student answer:</b>}

      <div style={{ display: fullScreen ? 'block' : 'none' }}>
        <b>The question:</b>
        <div className="alert alert-primary mb-2">A flight has <b>280 seats</b>.<br />
          The airline sells <b>340 tickets</b> for that same flight.<br />
          Each passenger shows up for the flight with <b>probability 0.85</b><br />
          What is the probability there <b>are enough seats</b> for the passengers who show up?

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

function getStudentData(classData, studentId) {
  // classData.students is an array of objects
  const students = classData.students
  if (!students) return null
  for (const student of students) {
    if (student.uid === studentId) {
      return student
    }
  }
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