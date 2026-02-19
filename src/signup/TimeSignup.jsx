import { useUser } from "../contexts/UserContext"
import { doc, setDoc } from "firebase/firestore"
import { useState } from "react";
import { useDocumentData } from "react-firebase-hooks/firestore"
import { SlotSelection } from "./SlotSelection";
import styled from "styled-components";
import { SelectedSlot } from "./SelectedSlot";
import { firestore } from "../firebaseApp"; // adjust path if needed
import { deleteField } from "firebase/firestore";


export const TimeSignup = ({ slotsPath, signupsPath, examId, lengthMins = 15 }) => {
  return <TimeSignupOuter>
    <h2>Reserve a Time</h2>
    <TimeSignupInner
      slotsPath={slotsPath}
      signupsPath={signupsPath}
      examId={examId}
      lengthMins={lengthMins}
    />
  </TimeSignupOuter>
}

const TimeSignupInner = ({ slotsPath, signupsPath, examId, lengthMins }) => {
  const db = firestore;
  const [slotsData, slotsLoading, slotsError] = useDocumentData(doc(db, slotsPath));
  const [signupsData, signupsLoading, signupsError] = useDocumentData(doc(db, signupsPath));
  const [signupRequestInProgress, setSignupRequestInProgress] = useState(false);

  const {user, userLoading } = useUser();
  const userId = user.uid;

  const qtrId = 'win25'

  const signupsSafe = signupsData || {}

  if (slotsLoading || signupsLoading) {
    return <></>;
  }

  if (slotsError || signupsError) {
    console.error("slotsError", slotsError);
    console.error("signupsError", signupsError);
    return <p>Error 500</p>;
  }

  const availableSlots = computeAvailibleSlots(slotsData, signupsSafe);
  //const selectedSlot = signupsSafe[userId];
  const selectedSlotId = findUserSlotId(signupsSafe, userId);
  console.log(selectedSlotId);

  const handleSlotSelection = async (slotId) => {
    if (!user) return;
    try {
      setSignupRequestInProgress(true);
      const signupDocRef = doc(db, "pep", qtrId, examId, "signups");
      // Specific document for this slot
      //const  = doc(colRef, slotId);
      console.log("slotID:");
      console.log(slotId);

      if (slotId === null) {
        // 🔥 User is un-signing → delete existing entry
        if (selectedSlotId) {
          await setDoc(
            signupDocRef,
            {
              [selectedSlotId]: deleteField(),
            },
            { merge: true }
          );
        }
        return;
      }

      await setDoc(
        signupDocRef,
        {
          [slotId]: {
            uid: userId,
            name: user.displayName,
            ta: slotsData[slotId].ta,
            date: slotsData[slotId].date,
            time: slotsData[slotId].time,
            timestamp: Date.now(),
          }
        },
        { merge: true } // ← critical
      );

    } catch (error) {
      console.error("Error updating slot:", error);
    } finally {
      setSignupRequestInProgress(false);
    }
  };

  if (signupRequestInProgress) {
    // return a bootstrap spinner
    return <div className="spinner-grow text-primary" role="status">
      <span className="visually-hidden">Loading...</span>
    </div>
  }

  if (selectedSlotId) {
    return <SelectedSlot
      selectedId={selectedSlotId}
      slotsData={slotsData}
      handleSlotSelection={handleSlotSelection}
      lengthMins={lengthMins}
    />
  }

  // if(!editable) {
  //   return <p>Personal Exam Prep have started and the signups are closed. </p>
  // }

  return <SlotSelection
    availableSlots={availableSlots}
    handleSlotSelection={handleSlotSelection}
  />
};


const findUserSlotId = (signups, userId) => {
  if (!signups || !userId) return null;

  for (const [slotId, signup] of Object.entries(signups)) {
    if (signup?.uid === userId) {
      return slotId;
    }
  }
  return null;
};



const computeAvailibleSlots = (slotsData, signupsData) => {
  // which slotIds are already used?
  const usedSlotIds = new Set(Object.keys(signupsData || {}))
  console.log(usedSlotIds);
  // dictionary from time to each free slotId at that time
  const availibleSlots = {}
  for (const slotId in slotsData) {

    // nobody has claimed this slot yet
    const isAvailable = !usedSlotIds.has(slotId)

    if (isAvailable) {
      const slotData = slotsData[slotId]
      const time = slotData.time
      const date = slotData.date
      const dateTime = `${date} ${time}`
      if (!availibleSlots[dateTime]) {
        availibleSlots[dateTime] = []
      }
      availibleSlots[dateTime].push(slotId)
    }
  }
  return availibleSlots
}

const TimeSignupOuter = styled.div`

  // min-height: 210px;
  // border: 1px solid #ccc;
  // padding: 20px;
  // border-radius: 10px;
  `