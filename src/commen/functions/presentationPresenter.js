// True when this roster row is the one presenting; guests (userID 0) can only match by guid
export const isPresentationPresenter = (row, presenter) => {
  if (!row || !presenter) return false;
  if (row.guid && presenter.guid && String(row.guid) === String(presenter.guid)) {
    return true;
  }
  return (
    Number(presenter.userID) > 0 && Number(row.userID) === Number(presenter.userID)
  );
};
