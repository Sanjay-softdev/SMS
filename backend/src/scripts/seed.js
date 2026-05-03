const supabase = require('../config/supabase');

async function seed() {
  const users = [
    { email: 'admin@sms.com', password: 'Password@123', fullName: 'Demo Admin', role: 'admin' },
    { email: 'hod@sms.com', password: 'Password@123', fullName: 'Demo HOD', role: 'hod', designation: 'Head of Department', assignedClass: 'BCA A', assignedSubject: 'Computer Networks' },
    { email: 'staff@sms.com', password: 'Password@123', fullName: 'Demo Staff', role: 'staff', designation: 'Assistant Professor', assignedClass: 'BCA B', assignedSubject: 'Data Structures' },
    { email: 'student@sms.com', password: 'Password@123', fullName: 'Demo Student', role: 'student', regNo: '2022001', batch: '2022-2025', year: '2nd' },
  ];

  for (const userData of users) {
    console.log(`\n--- Processing ${userData.email} (${userData.role}) ---`);
    
    // 1. Create/Get Auth User
    let userId;
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: userData.email,
      password: userData.password,
      email_confirm: true,
      user_metadata: { full_name: userData.fullName }
    });

    if (authError) {
      if (authError.message.includes('already registered')) {
        console.log(`User already exists in Auth. Fetching ID...`);
        const { data: usersList } = await supabase.auth.admin.listUsers();
        const user = usersList.users.find(u => u.email === userData.email);
        userId = user.id;
      } else {
        console.error(`Error creating auth user:`, authError.message);
        continue;
      }
    } else {
      userId = authData.user.id;
      console.log(`Auth user created: ${userId}`);
    }

    // 2. Create/Update User Profile
    const { error: profileError } = await supabase
      .from('user_profiles')
      .upsert({
        id: userId,
        role: userData.role,
        full_name: userData.fullName,
        is_active: true
      });

    if (profileError) {
      console.error(`Error upserting profile:`, profileError.message);
      continue;
    }
    console.log(`User profile updated.`);

    // 3. Create Specific Profiles
    if (userData.role === 'hod' || userData.role === 'staff') {
      const { error: facultyError } = await supabase
        .from('faculty_profiles')
        .upsert({
          user_id: userId,
          full_name: userData.fullName,
          designation: userData.designation,
          assigned_class: userData.assignedClass,
          assigned_subject: userData.assignedSubject,
          email: userData.email
        }, { onConflict: 'user_id' });

      if (facultyError) console.error(`Error upserting faculty profile:`, facultyError.message);
      else console.log(`Faculty profile updated.`);
    }

    if (userData.role === 'student') {
      // For students, we might need an auth user ID for 'assigned_staff_id'
      // but we'll leave it null for now or assign to HOD
      const { data: hodUser } = await supabase.from('user_profiles').select('id').eq('role', 'hod').single();

      const { error: studentError } = await supabase
        .from('students')
        .upsert({
          full_name: userData.fullName,
          register_number: userData.regNo,
          batch: userData.batch,
          year_of_study: userData.year,
          academic_year_of_joining: '2022',
          admission_date: new Date().toISOString().split('T')[0],
          email: userData.email,
          assigned_staff_id: hodUser ? hodUser.id : null
        }, { onConflict: 'register_number' });

      if (studentError) console.error(`Error upserting student profile:`, studentError.message);
      else console.log(`Student profile updated.`);
    }
  }

  console.log('\nSeed process completed.');
}

seed().catch(err => {
  console.error('Fatal seeding error:', err);
});
