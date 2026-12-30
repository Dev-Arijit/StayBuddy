import { Route } from "react-router-dom";
import StudentOverview from "../components/student/StudentOverview";
import SavedRooms from "../components/student/SavedRooms";
export default function studentRoutes() {
  return (
    <>
      <Route index element={<StudentOverview />} />
      <Route path="saved" element={<SavedRooms />} />
    </>
  );
}
