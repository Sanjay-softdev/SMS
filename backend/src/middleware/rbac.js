const PERMISSIONS = {
  'students:read:all':        ['admin', 'hod'],
  'students:read:own':        ['staff'],
  'students:create':          ['admin', 'staff'],
  'students:update:own':      ['admin', 'staff'],
  'students:delete:own':      ['admin', 'staff'],
  'students:restore':         ['admin'],
  'students:reassign':        ['admin'],
  'students:password_reset':  ['admin', 'staff'],
  'faculty:read:public':      ['admin', 'hod', 'staff'],
  'faculty:read:private':     ['admin', 'hod'],   // self handled in controller
  'faculty:update:own':       ['admin', 'staff'],
  'staff:manage':             ['admin'],
  'audit:read':               ['admin', 'hod'],
  'export:data':              ['admin', 'hod'],
  'settings:manage':          ['admin'],
};

const guard = (permission) => (req, res, next) => {
  const role = req.user.role;
  const allowed = PERMISSIONS[permission] || [];
  
  if (!allowed.includes(role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  
  next();
};

module.exports = { guard, PERMISSIONS };
