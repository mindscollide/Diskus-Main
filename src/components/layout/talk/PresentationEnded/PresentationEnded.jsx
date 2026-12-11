import React from "react";
import { useTranslation } from "react-i18next";
import VideoEnd from "../../../../assets/images/Recent Activity Icons/Video/VideoEnd.png";
import "./PresentationEnded.css";

// Full-screen "presentation ended" notice shown to participants who were inside the presentation
const PresentationEnded = ({ onClose }) => {
  const { t } = useTranslation();

  return (
    <div className="presentation-ended-overlay">
      <div className="presentation-ended-card">
        <img src={VideoEnd} alt="" draggable="false" />
        <p className="presentation-ended-title">{t("The-presentation-has-ended")}</p>
        <p className="presentation-ended-message">
          {t("The-presenter-has-ended-the-presentation")}
        </p>
        <p className="presentation-ended-message">{t("Thanks-for-joining")}</p>
        <button
          type="button"
          className="presentation-ended-close-btn"
          onClick={onClose}
        >
          {t("Close")}
        </button>
      </div>
    </div>
  );
};

export default PresentationEnded;
