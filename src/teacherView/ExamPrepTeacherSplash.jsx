import {SortableTable} from "../components/tables/SortableTable";
import { doc, FieldPath, getDoc, getDocs, getFirestore, updateDoc } from "firebase/firestore";
import { useQuarterId } from "../hooks/UseQuarterId";
import { Link, useParams } from "react-router-dom";
import { PepTeacherContext } from "./ExamPrepTeacherContext";
import { useContext, useEffect, useState } from "react";
import { FaCheck } from "react-icons/fa";
import styled from "styled-components";



export const ExamPrepTeacherSplash = () => {

  console.log("ExamPrepTeacherSplash")
  const qtrId = useQuarterId();
  const firestore = getFirestore();
  const examId = useParams().examId;
  console.log(examId)

  if (!qtrId || !examId) {
    return <p>Invalid URL</p>;
  }

  const {
    slotsData,
    slotToStudent,
    usersById,
    signupsData,
    isPepTeacherContextLoading,
    isPepTeacherContextError
  } = useContext(PepTeacherContext);

  const [publishedStatuses, setPublishedStatuses] = useState({});

  // Fetch all taScores for each student in parallel
  const fetchTaScoresForStudents = async () => {
    const promises = [];

    for (const [signupId, signup] of Object.entries(signupsData)) {
      const studentId = signup.uid
      if (!studentId) continue;

      const taScoresDocRef = doc(
        getFirestore(),
        "pep",
        qtrId,
        examId,
        "scores",
        "collection", // literal collection name
        studentId
      );

      promises.push(
        getDoc(taScoresDocRef).then((snap) => {
          return {
            studentId,
            taScoresData: snap.exists() ? snap.data() : null,
          };
        })
      );
  }


    // Wait for all promises to resolve
    const results = await Promise.all(promises);

    // Process results and update the publishedStatuses map
    const statusMap = {};
    results.forEach(({ studentId, taScoresData }) => {
      statusMap[studentId] = taScoresData?.isPublished || false;
    });

    setPublishedStatuses(statusMap);
  };

  useEffect(() => {
    fetchTaScoresForStudents();
  }, [slotToStudent]);

  if (isPepTeacherContextLoading) {
    return <></>;
  }

  if (isPepTeacherContextError) {
    return <p>Error 500: {isPepTeacherContextError}</p>;
  }

  const data = createDataTable(slotsData, slotToStudent, usersById, publishedStatuses);

  const timeSortFunction = (a, b, rowA, rowB) => {
    return rowA._timeSort - rowB._timeSort;
  };

  const customSortFunctions = {
    "Time": timeSortFunction,
    "Published": (a, b) => { return 0 },
    "Location": (a,b) => {return 0}
  };


  return <>
    <SortableTable
      data={data}
      defaultSortKey={"Time"}
      customSortFunctions={customSortFunctions} sortKey={undefined} sortDir={undefined} onSortChange={undefined} rowKey={undefined}    />
  </>
}

const createDataTable = (slotsData, slotToStudent, usersById, publishedStatuses) => {

  const data = []
  for (const slotId in slotsData) {
    const slot = slotsData[slotId]
    const studentId = slotToStudent[slotId]
    const studentData = usersById[studentId]

    data.push({
      'Time': `${slot.date}, ${slot.time}`, // display value
      //_timeSort: dateObj.getTime(), // hidden - I think sorting still does not work (Kelly)
      'TA': slot.ta,
      'Location': <EditableLocationCell slotId={slotId} initialValue={slot.location} />,
      'Student': studentData ? <StudentLink studentData={studentData} /> : '',
      'Student Email': studentData ? studentData.email : '',
      'TA Email': slot.email.toLowerCase(),
      'Published': <PublishedCheck
        publishedStatuses={publishedStatuses}
        studentId={studentId}
      />
    })
  }
  return data
}

const EditableLocationCell = ({ slotId, initialValue }) => {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(initialValue ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const qtrId = useQuarterId();
  const examId = useParams().examId;
  const firestore = getFirestore();

  useEffect(() => {
    // keep in sync if parent data changes
    setValue(initialValue ?? "");
  }, [initialValue]);

  const save = async (nextVal) => {
    const trimmed = (nextVal ?? "").trim();
    if (trimmed === (initialValue ?? "").trim()) {
      setEditing(false);
      return;
    }
    try {
      setSaving(true);
      setError("");
      const ref = doc(firestore, `pep/${qtrId}/${examId}/timeslots`);
      await updateDoc(ref, new FieldPath(slotId, "location"), trimmed);
      setEditing(false);
    } catch (e) {
      console.error(e);
      setError("Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      save(value);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setValue(initialValue ?? "");
      setEditing(false);
      setError("");
    }
  };

  if (!editing) {
    return (
      <LocationButton
        type="button"
        onClick={() => setEditing(true)}
        title="Click to edit location"
        
      >
        {value || <>TBD</>}
      </LocationButton>
    );
  }

  return (
      <LocationInput
        autoFocus
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={() => save(value)}
        disabled={saving}
        style={{ minWidth: 150 }}
        placeholder="Location"
      />
  );
};

const LocationButton = styled.button`
  width:200px;
  background: transparent;
  border: none;
  padding: 0;
  cursor: pointer;
  text-align:left;
  min-height:30px;
  display: block; 
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  direction: rtl;
  text-align: left;
`;

const LocationInput = styled.input`
  width:200px;
`

const PublishedCheck = ({ publishedStatuses, studentId }) => {

  const isPublished = publishedStatuses[studentId]
  if (isPublished) {
    return <FaCheck />

  }
  return <></>
}

const StudentLink = ({ studentData }) => {
  const qtrId = useQuarterId();
  const examId = useParams().examId;
  const url = `/pep/${qtrId}/${examId}/ta/${studentData.uid}`;

  return <Link to={url}>{studentData.name}</Link>;
};
