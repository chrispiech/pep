import React, { useEffect, useState } from "react";
//import "firebase/compat/auth";
import { functions } from "../firebaseApp";
import { doc, getFirestore, getDocs, collection } from "firebase/firestore";
import { useUser } from "../contexts/UserContext";
import { useQuarterId } from "../hooks/UseQuarterId";
import { useDocumentData, useDocumentDataOnce } from "react-firebase-hooks/firestore";
import { useParams } from "react-router-dom";


const defaultData = {
  slotsData: null,
  signupsData: null,
  usersById: null,
  slotToStudent: null,
  isPepTeacherContextLoading: false,
  isPepTeacherContextError: null,
};

export const PepTeacherContext = React.createContext(defaultData);
export const PepTeacherProvider = ({children}) => {
  console.log("PepTeacherProvider")

  const { qtrId, examId } = useParams();
  console.log({ qtrId, examId });

  
  console.log(useParams());

  const db = getFirestore();

  //const qtrId = useQuarterId()
  //const examId = useParams().examId

  const slotsPath = `pep/${qtrId}/${examId}/timeslots`
  const signupsPath = `pep/${qtrId}/${examId}/signups`
  console.log(slotsPath);
  console.log(signupsPath);

  const [slotsData, slotsLoading, slotsError] = useDocumentData(doc(db, slotsPath));
  const [signupsData, signupsLoading, signupsError] = useDocumentData(doc(db, signupsPath));

  console.log("RAW signupsData", signupsData);

  //var [classData, classLoading, classLoadingErr] = useDocumentDataOnce(doc(db, `class/${qtrId}/`));

  const isPepTeacherContextLoading = slotsLoading || signupsLoading;// || classLoading;
  const isPepTeacherContextError = slotsError || signupsError;// || classLoadingErr;

  const slotToStudent = reverseMap(signupsData);

  const [usersById, setUsersById] = useState({});



  useEffect(() => {
    const fetchUsers = async () => {
      const snap = await getDocs(collection(db, "users"));

      const map = {};

      snap.forEach(d => {
        const data = d.data();
        if (data.uid) {
          map[data.uid] = data; // key by the UID
        } else {
          console.warn("User missing uid field:", d.id, data);
        }
      });

      setUsersById(map);
    };

    fetchUsers();
  }, []);
  
  return (
    <PepTeacherContext.Provider
      value={{
        isPepTeacherContextLoading,
        isPepTeacherContextError,
        slotsData,
        signupsData,
        usersById,
        slotToStudent
      }}
    >
      {children}
    </PepTeacherContext.Provider>
  );
};


const reverseMap = (signupsData) => {
  if (!signupsData) return {};

  const reversed = {};

  for (const slotId in signupsData) {
    const signup = signupsData[slotId];
    console.log("DEBUG signupsData", signupsData);
    console.log("DEBUG signup", signup)

    if (!signup?.uid) continue;

    reversed[slotId] = signup.uid;
  }

  return reversed;
};
