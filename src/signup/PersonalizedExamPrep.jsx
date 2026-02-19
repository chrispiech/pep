import { TimeSignup } from "./TimeSignup"
import { useUser } from "../contexts/UserContext"
import { Handout } from "../components/handout/Handout"
import styled from "styled-components"
import { useDocumentData } from "react-firebase-hooks/firestore"
import { doc, getFirestore, getDoc } from "firebase/firestore"
import { Link } from "react-router-dom"
import { TimeProvider } from "../contexts/TimeContext"
import { useEffect, useState } from "react";

export default function PersonalizedExamPrep() {
  return <TimeProvider><Handout
    element={<PersonalizedExamPrepInner />}
  />
  </TimeProvider>
}

const PersonalizedExamPrepInner = () => {
  const qtrId = 'win25';
  const examId = 'midterm';

  return <>
    <h1>Personalized Exam Prep Signup</h1>
    <p className="text-align-justify">
      This year we are trying something <Blue>new in CS109</Blue>! In the past we have talked to many students <i>after</i> the midterm to get feedback on how they studied and what they found challenging. This quarter we are trying to get you those insights <b><i>before</i></b> the midterm so you can master the material more effectively. We call these 1:1s <Blue>Personalized Exam Prep</Blue>.
    </p>
    <p><b>How does it work?</b> You meet in-person with a TA a week before the midterm for 15 mins. You don't need to prepare or bring anything. The TA gets to know you and, after the session, sends you home with a draft of a study plan. Attending is part of course participation. You likely will not get your section TA, but it is possible (what is the probability???).</p>

    <PublishedGuide/>
    <hr/>

    

    <TimeSignup
      slotsPath={`pep/${qtrId}/${examId}/timeslots`}
      signupsPath={`pep/${qtrId}/${examId}/signups`}
      editable={false}
      examId={`${examId}`}
      qtrId={`${qtrId}`}
    />
    <hr/>
  </>


}

const PublishedGuide = () => {
  const qtrId = 'win25';
  const examId = 'midterm';

  const { user, loading } = useUser();
  console.log()
  const studentId = user?.uid;
  if (!studentId) return null;

  const taScoresDocRef = doc(
    getFirestore(),
    "pep",
    qtrId,
    examId,
    "scores",
    "collection",
    studentId
  );

  const [taScores, setTaScores] = useState(null);

  useEffect(() => {
    const fetchTaScores = async () => {
      const snap = await getDoc(taScoresDocRef);
      console.log("snap.exists():", snap.exists());
      console.log("snap.id:", snap.id);
      console.log("snap.data():", snap.data());
      if (snap.exists()) {
        setTaScores(snap.data());
      } else {
        setTaScores(null); // or initialize with default
      }
    };

    fetchTaScores();
  }, [studentId, qtrId, examId]);

  
  console.log("ISPUBLISHED studentId, qtrId, examId", studentId, qtrId, examId)
  console.log("ISPUBLISHED taScores", taScores)
  
  const isPublished = taScores?.isPublished

  if(isPublished) {
    const publishedUrl = `/${qtrId}/${examId}/guide/${studentId}`
    return <Link to={publishedUrl}className="btn btn-primary btn-lg">View My Personalized Guide</Link>
  }
  return <></>

}


const Blue = styled.b`
  color: blue;
`