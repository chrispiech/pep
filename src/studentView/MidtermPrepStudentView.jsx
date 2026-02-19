import { Handout } from "../components/handout/Handout";
import { doc, getFirestore, setDoc, getDoc } from "firebase/firestore";
import { useQuarterId } from "../hooks/UseQuarterId";
import { useStudentId } from "../hooks/UseStudentId";
import { useDocumentData } from "react-firebase-hooks/firestore";
import styled from "styled-components";
import { studyPlanTodos } from "./midtermGuideData/MidtermStudyTodos";
import CryptoJS from 'crypto-js'; // Import crypto-js for hashing
import { contentTodos } from "./midtermGuideData/MidtermContentTodos";
import { useUser } from "../contexts/UserContext";
import { proTips } from "./midtermGuideData/MidtermProTips";
import { useEffect, useState } from "react";


export const MidtermPrepStudentView = () => {
  return <Handout element={<Guide />} />;
};

const Guide = () => {
  return (
    <GuideOuter>
      <GuideContent />
    </GuideOuter>
  );
};

const GuideContent = () => {

  const studentId = useStudentId()
  const qtrId = useQuarterId()
  const examId = "midterm"

  const db = getFirestore();

  const {user, loading } = useUser()
  //console.log("userrrr", user);
  const userFirstName = user?.displayName ? user.displayName.split(' ')[0] : '';

  const [taScores, setTaScores] = useState(null);
  
  const taScoresDocRef = doc(
    getFirestore(),
    "pep",
    qtrId,
    examId,
    "scores",
    "collection",
    studentId
  );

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
  
  
  const studyPlanDataPath = `pep/${qtrId}/${examId}/guide/collection/${studentId}`

  const [studentPlanData, studentPlanDataLoading, studentPlanDataError] = useDocumentData(doc(db, studyPlanDataPath));
  //const [taScores, taScoresLoading, taScoresError] = useDocumentData(doc(db, taScoresPath));

  const personalNote = taScores?.personalNote
  const hasPersonalNote = personalNote && personalNote.length > 0
  //console.log(personalNote)
  //console.log(hasPersonalNote)
  console.log("taScoressss", taScores)

  if (studentPlanDataLoading) {
    return <></>
  }

  return (
    <>
      <h1>Midterm Study Plan for {userFirstName}</h1>
      <StudentPersonalNote
        userFirstName={userFirstName}
        examId={examId}
      />

      <hr />
      <ContentTodos
        studentPlanData={studentPlanData}
        taScores={taScores}
      />
      <StudyPlanTodos
        studentPlanData={studentPlanData}
      />

      <ProTips
        studentPlanData={studentPlanData}
        />

    </>
  );
};



export const StudentPersonalNote = ({ userFirstName, examId }) => {
  const midtermMsg = `thanks so much for taking your time to come to PEP! Best of luck getting ready for the midterm this coming week. We are rooting for you and hope you both rock the exam and enjoy the process of taking a deep dive into the material. Below are some light notes on how to think about studying the core concepts for you, plus a ton of pro tips and study todo's compiled by the whole teaching team.`
  const finalMsg = `we are rooting for you as you prep for the final exam this week. Here are a few notes on what topics to prioritize when you start studying, plus all the advice we could think up to give you. You are going to rock the exam!`   
  
  const midtermNote = `Hey ${userFirstName}, ` + midtermMsg
  const finalNote = `Hey ${userFirstName}, ` + finalMsg
  const defaultNote = examId === 'midterm' ? midtermNote : finalNote
  return <div className="alert alert-primary">
    <b>Notes from the meeting:</b> {defaultNote}
  </div>
}



const ContentTodos = ({ studentPlanData, taScores }) => {

  const contentTodosEdited = JSON.parse(JSON.stringify(contentTodos));

  function inject(item, score, feedbackMap) {
    if (score === null) {
      return
    }
    const feedback = feedbackMap[score]
    if (!feedback) {
      return
    }
    item.taInsight = feedback
  }

  console.log(taScores)

  // core probability feedback
  inject(contentTodosEdited[0], taScores?.warmupQuestion, {
    'n/a': null,
    1: <div className="alert alert-danger"><b>Start here!</b> This content is 10/10 important and is a basis for other material. Core Probability the right place to start your review.</div>,
    2: <div className="alert alert-warning"><b>Start here!</b> This content is 10/10 important and is a basis for other material. Core Probability the right place to start your review.</div>,
    3: <div className="alert alert-warning"><b>Start here!</b> This content is 10/10 important and is a basis for other material. Core Probability the right place to start your review.</div>,
    4: <div className="alert alert-primary"><b>Review is always a good idea:</b> You look solid here! We didn't touch on everything from Core Probability in the warmup (eg Bayes or Law of Total Probability) so make sure you know those too.</div>,
    5: <div className="alert alert-primary"><b>Looking good.</b> You look solid here! We didn't touch on everything from Core Probability in the warmup (eg Bayes or Law of Total Probability) so make sure you know those too.</div>
  })


  // random variable feedback
  const reviewSolutionScore = taScores?.reviewSolution
  if (reviewSolutionScore > 0 && reviewSolutionScore < 4) {
    const severity = reviewSolutionScore < 2 ? 'danger' : 'warning'
    const randomVariableSerious = <div className={`alert alert-${severity}`}><b>More study here!</b> Make sure to spend a lot of time on Random Variables. Binomial is a good start, then focus on Poisson, Normal, Exponential, Uniform, Geometric, NegBinomial (in that order)</div>
    contentTodosEdited[1].taInsight = randomVariableSerious
  } else {
    const gaussApproxScore = taScores?.gaussianApprox
    const general = `Gaussian approximation is one of the many "extras" to know. Make sure to review the broader set of tasks related to random variables: Expectation, Variance, using a CDF vs PDF etc.`
    if (gaussApproxScore < 4 || gaussApproxScore == 0 || gaussApproxScore == 'n/a') {
      const gaussApproxMessage = <div className={`alert alert-warning`}><b>Getting there.</b> The Binomial looked solid! {general}</div>
      contentTodosEdited[1].taInsight = gaussApproxMessage
    } else {
      const gaussApproxMessage = <div className={`alert alert-primary`}><b>Solid footing.</b> The Binomial and Gaussian approximation looked great! {general}</div>
      contentTodosEdited[1].taInsight = gaussApproxMessage
    }
  }

  // bayesian inference feedback
  const generalInference = `We didn't touch on Law of Total Probability with random variables and we didn't mix continuous and discrete. Make sure you know those too!`
  inject(contentTodosEdited[2], taScores?.inference, {
    'n/a': <div className="alert alert-warning"><b>Make sure to get here</b> This content is 10/10 important for the midterm and also for the next half of class. Inference is best learned once you feel comfortable with the core and random variables. Make sure to get to mastery of this before the test.</div>,
    1: <div className="alert alert-warning"><b>Make sure to get here</b> This content is 10/10 important for the midterm and also for the next half of class. Inference is best learned once you feel comfortable with the core and random variables. Make sure to get to mastery of this before the test.</div>,
    2: <div className="alert alert-warning"><b>Make sure to get here</b> This content is 10/10 important for the midterm and also for the next half of class. Inference is best learned once you feel comfortable with the core and random variables. Make sure to get to mastery of this before the test.</div>,
    3: <div className="alert alert-warning"><b>You are getting there</b> This content is 10/10 important for the midterm and also for the next half of class. Inference is best learned once you feel comfortable with the core and random variables. Make sure to get to mastery of this before the test.</div>,
    4: <div className="alert alert-primary"><b>Rock on</b> Inference is not easy. {generalInference}</div>,
    5: <div className="alert alert-primary"><b>Wow</b> Looking super. {generalInference}</div>
  })

  return <>
    <h2>1. Content Highlights</h2>
    <CheckboxList
      data={studentPlanData}
      outline={contentTodosEdited}
    />
  </>
}

const ProTips = ({ studentPlanData }) => {
  return (
    <>
      <h2>3. Pro Tips</h2>
      <CheckboxList
        data={studentPlanData}
        outline={proTips}
      />
    </>
  );
};

const StudyPlanTodos = ({ studentPlanData }) => {
  return (
    <>
      <h2>2. Study Plan To-Dos</h2>
      <CheckboxList
        data={studentPlanData}
        outline={studyPlanTodos}
      />
    </>
  );
};

const CheckboxList = ({ data, outline }) => {
  return <List>
    {outline.map((todo, index) => (
      <ListItem key={index}>
        <Checkbox data={data} taskStr={todo.task} />
        <TextWrapper>
          <Insight>{todo.task}</Insight>
          {todo.details && <span><br /><TaInsight taInsight={todo?.taInsight} /> {todo.details}</span>}

          {todo.subtasks && (
            <NestedList>
              {todo.subtasks.map((subtask, subIndex) => (
                <ListItem key={subIndex}>
                  <Checkbox data={data} taskStr={subtask.task} />
                  <TextWrapper>{subtask.task}</TextWrapper>
                </ListItem>
              ))}
            </NestedList>
          )}

        </TextWrapper>
      </ListItem>
    ))}
  </List>
}

const TaInsight = ({ taInsight }) => {
  if (!taInsight) {
    return null
  }
  return <>{taInsight}</>

}

const Checkbox = ({ data, taskStr }) => {

  const studentId = useStudentId()
  const qtrId = useQuarterId()
  const db = getFirestore();

  const studyPlanDataPath = `personalexamprep/${qtrId}/midterm/students/${studentId}/planchecklist`

  // Generate a SHA-256 hash based on taskStr
  const dataKey = CryptoJS.SHA256(taskStr).toString(CryptoJS.enc.Hex); // Convert to hex string


  const isSelected = data?.[dataKey]

  const onClick = async () => {
    const newData = { [dataKey]: !isSelected };
    const docRef = doc(db, studyPlanDataPath);

    try {
      await setDoc(docRef, newData, { merge: true });
    } catch (error) {
      console.error("Error updating document: ", error);
    }
  };

  return <CheckboxWrapper>
    <input type="checkbox" checked={!!isSelected} onChange={onClick} />
  </CheckboxWrapper>
}

const GuideOuter = styled.div``;

const List = styled.ul`
  list-style-type: none;
  padding-left: 0;
`;

const ListItem = styled.li`
  display: flex;
  align-items: flex-start;
  margin-bottom: 7;
`;

const CheckboxWrapper = styled.div`
  margin-right: 10px;
  margin-top: 1px;

  input[type="checkbox"] {
    zoom: 1.3;
    /* transform: scale(1.3); Increase or decrease the value to adjust size */
    background-color: white;
  }
`;

const TextWrapper = styled.div`
  flex: 1;
`;

const NestedList = styled.ul`
  list-style-type: none;
  padding-left: 20px;
`;

const Insight = styled.span`
  font-weight: 800;
  color: #3a6da3; /* A slightly more saturated blue */
`

function hash(taskStr) {
  throw new Error("Function not implemented.");
}
