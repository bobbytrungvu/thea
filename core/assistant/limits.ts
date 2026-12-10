// The longest message a therapist may send to the assistant, in characters.
// A real request is one sentence. 500 characters is about 80 to 100 words,
// so nobody hits it by accident, and an abusive request costs almost nothing.
// The page and the server both use this value, so they cannot disagree.
export const MAX_MESSAGE_LENGTH = 500;
