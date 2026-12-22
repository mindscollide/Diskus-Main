import { useMemo } from "react";
import { useSelector } from "react-redux";

/** "People" dropdown options: every assignee except the logged-in user. */
const useAssigneeOptions = () => {
  const users = useSelector((state) => state.assignees.user);
  return useMemo(() => {
    const userID = localStorage.getItem("userID");
    return (users || [])
      .filter((user) => !userID.includes(user.pK_UID))
      .map((user) => ({
        value: user.pK_UID,
        label: (
          <span className='d-flex align-items-center gap-2' key={user.pK_UID}>
            <img
              draggable='false'
              width={"25px"}
              height='25px'
              className='rounded-circle'
              src={`data:image/jpeg;base64,${user.displayProfilePictureName}`}
              alt=''
            />
            {user.name}
          </span>
        ),
      }));
  }, [users]);
};

export default useAssigneeOptions;
