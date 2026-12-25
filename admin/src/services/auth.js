export const setAuth = (token, admin) => {
  localStorage.setItem('token', token);
  localStorage.setItem('admin', JSON.stringify(admin));
};

export const getAuth = () => {
  const token = localStorage.getItem('token');
  const adminData = localStorage.getItem('admin');
  
  if (!token || !adminData) return null;
  
  try {
    const admin = JSON.parse(adminData);
    return { token, admin };
  } catch (error) {
    return null;
  }
};

export const clearAuth = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('admin');
};

export const isAuthenticated = () => {
  return !!localStorage.getItem('token');
};
