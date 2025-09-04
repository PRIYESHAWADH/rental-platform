/**
 * Validation utilities for the rental platform
 */

/**
 * Validate an Indian PAN (Permanent Account Number)
 * @param pan The PAN to validate
 * @returns Whether the PAN is valid
 */
export function isValidPAN(pan: string): boolean {
  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  return panRegex.test(pan);
}

/**
 * Validate an Indian GST number
 * @param gst The GST number to validate
 * @returns Whether the GST number is valid
 */
export function isValidGST(gst: string): boolean {
  const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  return gstRegex.test(gst);
}

/**
 * Validate an Indian Aadhaar number
 * @param aadhaar The Aadhaar number to validate
 * @returns Whether the Aadhaar number is valid
 */
export function isValidAadhaar(aadhaar: string): boolean {
  const aadhaarRegex = /^[2-9]{1}[0-9]{11}$/;
  return aadhaarRegex.test(aadhaar);
}

/**
 * Validate an Indian mobile number
 * @param mobile The mobile number to validate
 * @returns Whether the mobile number is valid
 */
export function isValidIndianMobile(mobile: string): boolean {
  const mobileRegex = /^(\+91[\-\s]?)?[6789]\d{9}$/;
  return mobileRegex.test(mobile);
}

/**
 * Validate an Indian postal code
 * @param postalCode The postal code to validate
 * @returns Whether the postal code is valid
 */
export function isValidIndianPostalCode(postalCode: string): boolean {
  const postalCodeRegex = /^[1-9][0-9]{5}$/;
  return postalCodeRegex.test(postalCode);
}

/**
 * Validate an Indian bank IFSC code
 * @param ifsc The IFSC code to validate
 * @returns Whether the IFSC code is valid
 */
export function isValidIFSC(ifsc: string): boolean {
  const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
  return ifscRegex.test(ifsc);
}

/**
 * Validate a strong password
 * @param password The password to validate
 * @returns Whether the password is strong
 */
export function isStrongPassword(password: string): boolean {
  // At least 8 characters, 1 uppercase, 1 lowercase, 1 number, 1 special character
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\da-zA-Z]).{8,}$/;
  return passwordRegex.test(password);
}

/**
 * Validate an email address
 * @param email The email to validate
 * @returns Whether the email is valid
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email);
}