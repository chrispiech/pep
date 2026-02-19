import styled from "styled-components"
import { useParams } from "react-router-dom"
import { MidtermPep } from "./peps/MidtermPep"
import { FinalPep } from "./peps/FinalPep"

export const ExamPrepTeacherPage = () => {
  return <HandoutOuter>
    <HandoutMain>
      <HandoutInner />
    </HandoutMain>
  </HandoutOuter>
}

const HandoutInner = () => {

  const examId = useParams().examId

  if(examId == 'final') {
    return <FinalPep/>
  }

  return <MidtermPep/>
}



const HandoutOuter = styled.div`
  padding: 20px;
  display: flex;
  justify-content: center;
`

const HandoutMain = styled.div`
  max-width: 670px;
`

