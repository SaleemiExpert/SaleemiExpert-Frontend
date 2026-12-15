import { useSiteData } from "../../context/SiteDataContext";
import {
  ClassSubjectsSection,
  ClassPackagesSection,
  ClassInfoSection,
  BookedSlotsSection,
} from "./AboutAdminPage";

// Admin → Online Classes: set the Daily / Weekly / Monthly
// package prices shown on the public /online-classes page.
export const OnlineClassesAdminPage = () => {
  const { owner, updateOwner } = useSiteData();

  return (
    <div>
      <h2
        style={{
          color: "#ffffff",
          fontSize: "1.6rem",
          fontWeight: 800,
          marginBottom: "0.4rem",
        }}
      >
        🎓 Online Classes
      </h2>
      <p
        style={{
          color: "#9ca3af",
          fontSize: "0.92rem",
          lineHeight: 1.65,
          marginBottom: "1.75rem",
        }}
      >
        Set your Daily, Weekly and Monthly package prices here. They appear
        on the public Online Classes page as soon as you press Save Changes.
      </p>
      <ClassSubjectsSection owner={owner} updateOwner={updateOwner} />
      <ClassPackagesSection owner={owner} updateOwner={updateOwner} />
      <ClassInfoSection owner={owner} updateOwner={updateOwner} />
      <BookedSlotsSection owner={owner} updateOwner={updateOwner} />
    </div>
  );
};
