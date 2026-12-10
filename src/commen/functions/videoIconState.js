import store from "@/store/store";

// True when the meeting video icon is greyed (flag true) but this user is not actually in, or joining, a meeting video
export const isVideoIconStateStuck = (flagValue) => {
  if (!flagValue) return false;
  try {
    const v = store.getState().videoFeatureReducer || {};
    const panelOpen =
      v.maximizeParticipantVideoFlag ||
      v.normalParticipantVideoFlag ||
      v.MaximizeHostVideoFlag ||
      v.NormalHostVideoFlag ||
      v.MaximizeVideoFlag ||
      v.NormalizeVideoFlag ||
      v.MinimizeVideoFlag ||
      v.presenterViewFlag;
    const inVideo =
      localStorage.getItem("isMeetingVideo") === "true" ||
      sessionStorage.getItem("isWaiting") === "true";
    return !panelOpen && !inVideo;
  } catch {
    return false;
  }
};
