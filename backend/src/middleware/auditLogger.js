const supabase = require('../config/supabase');

const logAction = async ({
  actorId, actorName, actorRole,
  targetId, targetType, actionType,
  oldValues, newValues, ip
}) => {
  try {
    await supabase.from('audit_logs').insert({
      actor_id: actorId,
      actor_name: actorName,
      actor_role: actorRole,
      target_id: targetId,
      target_type: targetType,
      action_type: actionType,
      old_values: oldValues ?? null,
      new_values: newValues ?? null,
      ip_address: ip,
    });
  } catch (error) {
    console.error('Audit log error:', error);
  }
};

const auditMiddleware = (targetType, actionType) => async (req, res, next) => {
  // Capture original res.json to log after response
  const originalJson = res.json;
  res.json = function (body) {
    // Only log successful mutations or specific failures if needed
    if (res.statusCode >= 200 && res.statusCode < 300) {
      logAction({
        actorId: req.user.id,
        actorName: req.user.full_name,
        actorRole: req.user.role,
        targetId: req.params.id || body.id,
        targetType,
        actionType,
        oldValues: req.oldValues, // can be attached in controller
        newValues: req.body,
        ip: req.ip
      });
    }
    return originalJson.call(this, body);
  };
  next();
};

module.exports = { logAction, auditMiddleware };
