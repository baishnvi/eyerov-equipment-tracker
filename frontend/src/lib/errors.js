export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) {
    return fallback;
  }

  if (error.response) {
    return error.response.data?.message || fallback;
  }

  if (error.code === 'ECONNABORTED') {
    return 'The request took too long to complete. Please try again.';
  }

  if (error.code === 'ERR_NETWORK') {
    return "We couldn't reach the API server. Check your connection and try again.";
  }

  return error.message || fallback;
}

export function getApiFieldErrors(error) {
  const list = error?.response?.data?.errors;

  if (!Array.isArray(list)) {
    return {};
  }

  return list.reduce((fields, item) => {
    if (item?.field && !fields[item.field]) {
      fields[item.field] = item.message;
    }
    return fields;
  }, {});
}
