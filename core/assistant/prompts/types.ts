// What a prompt needs to know when it is built.
export type PromptContext = {
  // Today's date as YYYY-MM-DD.
  today: string;
  // The therapist's time zone, such as "Europe/London".
  timezone: string;
};
