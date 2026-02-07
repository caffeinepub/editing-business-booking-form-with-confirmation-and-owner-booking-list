export function validateBookingForm(
  customerName: string,
  contactNumber: string,
  editType: string
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!customerName.trim()) {
    errors.customerName = 'Name is required';
  }

  if (!contactNumber.trim()) {
    errors.contactNumber = 'Contact number is required';
  } else if (contactNumber.length < 10) {
    errors.contactNumber = 'Contact number must be at least 10 digits';
  } else if (contactNumber.length > 15) {
    errors.contactNumber = 'Contact number must not exceed 15 digits';
  }

  if (!editType.trim()) {
    errors.editType = 'Edit type is required';
  }

  return errors;
}
