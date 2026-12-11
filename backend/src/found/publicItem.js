// BR-01: Only public information is returned.
// Private information such as keepingPlace and verificationAnswer is hidden.

export function toListItem(item) {
  return {
    id: item.id,
    title: item.title,
    description: item.description,
    categoryId: item.categoryId,
    locationId: item.locationId,
    dateFound: item.dateFound,
    status: item.status,
  };
}
