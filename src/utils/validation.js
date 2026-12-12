// Returns an object of field -> message. Empty object means valid.
export function validateProof({ status, imageUri, recipientName, note }) {
  const errors = {};
  const name = recipientName.trim();
  const text = note.trim();

  if (!status) errors.status = 'Choose what happened with this delivery.';

  if (status === 'DELIVERED') {
    if (!imageUri) errors.image = 'Add a photo of the delivered parcel.';
    if (name.length < 2) errors.recipientName = 'Enter the name of the person who received it.';
    else if (!/^[A-Za-z][A-Za-z .'-]*$/.test(name)) errors.recipientName = 'Use letters only in the name.';
  }

  if ((status === 'FAILED' || status === 'RETURNED') && text.length < 5) {
    errors.note = 'Add a short reason (at least 5 characters).';
  }

  if (text.length > 200) errors.note = 'Keep the note under 200 characters.';

  return errors;
}
