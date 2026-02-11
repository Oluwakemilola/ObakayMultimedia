// Custom response helper
export const sendResponse = (res, statusCode, success, code, message, data = null) => {
  const response = {
    success,
    code,
    message,
  };
  if (data) {
    response.data = data;
  }
  return res.status(statusCode).json(response);
};