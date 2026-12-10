/**
 * Free trial length offered at checkout in the app. Must match STRIPE_TRIAL_DAYS on the
 * app's production environment: if trials are switched off there, the site must not
 * advertise one.
 */
export const TRIAL_DAYS = 14;

export const TRIAL_LABEL = `${TRIAL_DAYS}-day free trial`;
