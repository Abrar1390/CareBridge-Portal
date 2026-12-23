const parsePagination = (queryParams = {}) => {
  const page = Math.max(1, parseInt(queryParams.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(queryParams.limit, 10) || 10));
  const offset = (page - 1) * limit;
  return { page, limit, offset };
};

const formatPaginatedResponse = (items, total, page, limit) => {
  const totalCount = Number(total) || 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / limit));
  return {
    items,
    pagination: {
      total: totalCount,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
};

module.exports = {
  parsePagination,
  formatPaginatedResponse,
};
