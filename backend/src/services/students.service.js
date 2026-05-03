const supabase = require('../config/supabase');

const listAllStudents = async () => {
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .is('deleted_at', null);
  if (error) throw error;
  return data;
};

const listStudentsByStaff = async (staffId) => {
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('assigned_staff_id', staffId)
    .is('deleted_at', null);
  if (error) throw error;
  return data;
};

const getStudentDetail = async (studentId, user) => {
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('id', studentId)
    .single();

  if (error || !data) throw { status: 404, message: 'Student not found' };

  // RBAC check
  if (user.role === 'staff' && data.assigned_staff_id !== user.id) {
    throw { status: 403, message: 'Forbidden' };
  }
  if (user.role === 'student' && data.id !== user.id) {
    throw { status: 403, message: 'Forbidden' };
  }

  return data;
};

const addStudent = async (studentData) => {
  const { data, error } = await supabase
    .from('students')
    .insert(studentData)
    .select()
    .single();
  if (error) throw error;
  return data;
};

const modifyStudent = async (studentId, updateData, user) => {
  // Check ownership if staff
  if (user.role === 'staff') {
    const { data: student } = await supabase
      .from('students')
      .select('assigned_staff_id')
      .eq('id', studentId)
      .single();
    if (!student || student.assigned_staff_id !== user.id) {
      throw new Error('Forbidden');
    }
  }

  const { data, error } = await supabase
    .from('students')
    .update(updateData)
    .eq('id', studentId)
    .select()
    .single();
  if (error) throw error;
  return data;
};

const removeStudent = async (studentId, user) => {
  // Check ownership if staff
  if (user.role === 'staff') {
    const { data: student } = await supabase
      .from('students')
      .select('assigned_staff_id')
      .eq('id', studentId)
      .single();
    if (!student || student.assigned_staff_id !== user.id) {
      throw new Error('Forbidden');
    }
  }

  const { data, error } = await supabase
    .from('students')
    .update({ 
      deleted_at: new Date().toISOString(),
      deleted_by: user.id
    })
    .eq('id', studentId)
    .select()
    .single();
  if (error) throw error;
  return data;
};

const recoverStudent = async (studentId) => {
  const { data, error } = await supabase
    .from('students')
    .update({ 
      deleted_at: null,
      deleted_by: null
    })
    .eq('id', studentId)
    .select()
    .single();
  if (error) throw error;
  return data;
};

module.exports = {
  listAllStudents,
  listStudentsByStaff,
  getStudentDetail,
  addStudent,
  modifyStudent,
  removeStudent,
  recoverStudent
};
