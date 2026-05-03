const supabase = require('../config/supabase');

const listPublicFaculty = async () => {
  const { data, error } = await supabase
    .from('faculty_profiles')
    .select('id, photo_url, full_name, designation, assigned_class, assigned_subject, display_label')
    .is('deleted_at', null);
  if (error) throw error;
  return data;
};

const getFacultyDetail = async (facultyId, user) => {
  let query = supabase.from('faculty_profiles').select('*').eq('id', facultyId).single();

  const { data, error } = await query;
  if (error || !data) throw { status: 404, message: 'Faculty not found' };

  // RBAC: Staff sees private only for self. Admin/HOD see all.
  const isSelf = user.role === 'staff' && data.user_id === user.id;
  const isPrivileged = ['admin', 'hod'].includes(user.role);

  if (!isSelf && !isPrivileged) {
    // Return only public fields if not self or admin/hod
    return {
      id: data.id,
      photo_url: data.photo_url,
      full_name: data.full_name,
      designation: data.designation,
      assigned_class: data.assigned_class,
      assigned_subject: data.assigned_subject,
      display_label: data.display_label
    };
  }

  return data;
};

const modifyFaculty = async (facultyId, updateData, user) => {
  // Check ownership if staff
  if (user.role === 'staff') {
    const { data: faculty } = await supabase
      .from('faculty_profiles')
      .select('user_id')
      .eq('id', facultyId)
      .single();
    if (!faculty || faculty.user_id !== user.id) {
      throw new Error('Forbidden');
    }
  }

  const { data, error } = await supabase
    .from('faculty_profiles')
    .update(updateData)
    .eq('id', facultyId)
    .select()
    .single();
  if (error) throw error;
  return data;
};

module.exports = {
  listPublicFaculty,
  getFacultyDetail,
  modifyFaculty
};
