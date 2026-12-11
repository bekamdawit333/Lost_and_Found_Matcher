export function createMemoryRepo({ lostReports, foundItems }) {
  const available = () =>
    foundItems.filter((f) => f.status === "AVAILABLE");

  return {
    async getLostReport(id) {
      return lostReports.find((r) => r.id === id) || null;
    },

    async findMatchCandidates({
      categoryId,
      foundOnOrAfter,
      excludeFinderId,
    }) {
      return available().filter(
        (f) =>
          f.categoryId === categoryId &&
          f.dateFound >= foundOnOrAfter &&
          f.finderId !== excludeFinderId
      );
    },

    async searchFound(filters, { limit, offset }) {
      let rows = available();

      if (filters.categoryId !== undefined) {
        rows = rows.filter((f) => f.categoryId === filters.categoryId);
      }

      if (filters.locationId !== undefined) {
        rows = rows.filter((f) => f.locationId === filters.locationId);
      }

      if (filters.from) {
        rows = rows.filter((f) => f.dateFound >= filters.from);
      }

      if (filters.to) {
        rows = rows.filter((f) => f.dateFound <= filters.to);
      }

      for (const keyword of filters.keywords) {
        rows = rows.filter((f) =>
          `${f.title} ${f.description}`.toLowerCase().includes(keyword)
        );
      }

      rows = [...rows].sort(
        (a, b) =>
          b.dateFound.localeCompare(a.dateFound) || b.id - a.id
      );

      return {
        rows: rows.slice(offset, offset + limit),
        total: rows.length,
      };
    },
  };
}
