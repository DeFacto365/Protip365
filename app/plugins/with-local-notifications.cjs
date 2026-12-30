const { withEntitlementsPlist } = require('expo/config-plugins');

// The app schedules local reminders only; it does not register for remote push.
// Register before expo-notifications: entitlement mods execute in reverse order.
module.exports = (config) => withEntitlementsPlist(config, (config) => {
  delete config.modResults['aps-environment'];
  return config;
});
