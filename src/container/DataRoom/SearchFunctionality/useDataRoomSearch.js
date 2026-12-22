import { useState } from "react";
import { buildDefaultSearchFields } from "./searchPayload";

// Filter chips shown above the search results (Date / Type / Location / People)
const EMPTY_RESULT_FIELDS = {
  Date: null,
  Type: null,
  Location: null,
  People: null,
};

/**
 * All the state of the Data Room search, in one place.
 *
 * - searchDataFields:   the filters that are sent to the search API
 * - searchResultsFields: the chips shown above the results
 * - searchbarshow:      the dropdown under the search input is open
 * - searchTabOpen:      the results screen replaces the normal listing
 *
 * The result is spread on both search screens:
 *   <SearchBarComponent {...search} />   <SearchComponent {...search} />
 */
const useDataRoomSearch = () => {
  const [searchDataFields, setSearchDataFields] = useState(() =>
    buildDefaultSearchFields({
      userID: localStorage.getItem("userID"),
      organizationID: localStorage.getItem("organizationID"),
    }),
  );
  const [searchResultsFields, setSearchResultFields] =
    useState(EMPTY_RESULT_FIELDS);
  const [searchbarshow, setSearchbarshow] = useState(false);
  const [searchTabOpen, setSearchTabOpen] = useState(false);

  return {
    searchDataFields,
    setSearchDataFields,
    searchResultsFields,
    setSearchResultFields,
    searchbarshow,
    setSearchbarshow,
    searchTabOpen,
    setSearchTabOpen,
  };
};

export default useDataRoomSearch;
