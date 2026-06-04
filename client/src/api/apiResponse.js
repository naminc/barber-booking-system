export const hasApiSuccess = (response) => {
  return response?.success === true;
};

export const unwrapApiData = (
  response,
  fallbackKey = null,
  defaultValue = null
) => {
  if (response == null) {
    return defaultValue;
  }

  if (response.data !== undefined) {
    return response.data;
  }

  if (fallbackKey && response[fallbackKey] !== undefined) {
    return response[fallbackKey];
  }

  return response ?? defaultValue;
};

export const unwrapApiList = (response, fallbackKey = null) => {
  if (Array.isArray(response)) {
    return response;
  }

  const data = unwrapApiData(response, fallbackKey, []);
  return Array.isArray(data) ? data : [];
};

export const unwrapPaginatedResponse = (response, fallbackKey = null) => {
  const data = unwrapApiList(response, fallbackKey);

  return {
    data,
    pagination: response?.pagination || null,
    raw: response,
  };
};

export const getApiMessage = (response, fallback = "") => {
  return response?.message || fallback;
};

export const getApiErrorMessage = (error, fallback = "Có lỗi xảy ra") => {
  return (
    error?.response?.data?.error ||
    error?.response?.data?.message ||
    error?.error ||
    error?.message ||
    fallback
  );
};
