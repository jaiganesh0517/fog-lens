
import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api",

  timeout: 30000,

  headers: {
    Accept: "application/json",
  },
});

export async function apiRequest(
  endpoint,
  {
    method = "GET",
    body,
    params,
    token,
    signal,
  } = {}
) {
  const response = await api.request({
    url: endpoint,
    method,
    data: body,
    params,
    signal,

    headers: token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : {},
  });

  return response.data;
}

export function getApiErrorMessage(error) {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.message ||
      error.message ||
      "Unable to connect to the server."
    );
  }

  return "An unexpected error occurred.";
}

export default api;
