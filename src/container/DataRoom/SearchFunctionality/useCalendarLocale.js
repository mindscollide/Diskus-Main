import gregorian from "react-date-object/calendars/gregorian";
import gregorian_ar from "react-date-object/locales/gregorian_ar";
import gregorian_en from "react-date-object/locales/gregorian_en";

/** Calendar + locale props for the date pickers, from the app language. */
const useCalendarLocale = () => {
  const lang = localStorage.getItem("i18nextLng");
  return {
    calendarValue: gregorian,
    localValue: lang === "ar" ? gregorian_ar : gregorian_en,
  };
};

export default useCalendarLocale;
