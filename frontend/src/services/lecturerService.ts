import api from "./api";

export const getLecturers = async () => {
  const res = await api.get("/lecturers");
  return res.data;
};

export const createLecturer = async (data: {
  full_name: string;
  email: string;
}) => {
  return await api.post("/lecturers", data);
};

export const updateLecturer = async (
  id: number,
  data: {
    full_name?: string;
    email?: string;
    password?: string;
  }
) => {
  return await api.put(`/lecturers/${id}`, data);
};

export const deleteLecturer = async (id: number) => {
  return await api.delete(`/lecturers/${id}`);
};
