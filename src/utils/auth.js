import jwtDecode from 'jwt-decode';


export const setToken = (token) => {
  localStorage.setItem('token', token);
};
export const removeToken = () => localStorage.removeItem('token');


export const getToken = () => {
  return localStorage.getItem('token');
};

export const getUserId = () => {
  const token = getToken();
  if (!token) return null;
  const decoded = jwtDecode(token);
  return decoded.id || decoded.userId;
};