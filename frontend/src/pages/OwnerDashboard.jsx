import { Route } from "react-router-dom";
import DashboardOverview from "../components/dashboard/DashboardOverview";
import OwnerProperties from "../components/dashboard/OwnerProperties";
import AddPropertyForm from "../components/dashboard/AddPropertyForm";
import Revenue from "../components/dashboard/Revenue";
export default function ownerRoutes() {
  return (
    <>
      <Route index element={<DashboardOverview />} />
      <Route path="properties" element={<OwnerProperties />} />
      <Route path="properties/add" element={<AddPropertyForm key="new" />} />
      <Route path="properties/:id/edit" element={<AddPropertyForm key="edit" />} />
      <Route path="analytics" element={<Revenue />} />
    </>
  );
}
