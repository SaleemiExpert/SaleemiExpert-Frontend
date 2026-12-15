import { useSiteData } from "../../context/SiteDataContext";
import { DownloadsSection, FollowPromptSection } from "./AboutAdminPage";

// Admin → Downloads: manage the free files shown on the public
// /downloads page and the homepage Downloads section.
export const DownloadsAdminPage = () => {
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
        ⬇ Downloads
      </h2>
      <p
        style={{
          color: "#9ca3af",
          fontSize: "0.92rem",
          lineHeight: 1.65,
          marginBottom: "1.75rem",
        }}
      >
        Add, edit or remove the free files visitors can download from the
        public Downloads page.
      </p>
      <FollowPromptSection owner={owner} updateOwner={updateOwner} />
      <DownloadsSection owner={owner} updateOwner={updateOwner} />
    </div>
  );
};
