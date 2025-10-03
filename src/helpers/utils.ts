



export interface BothApiKeys {
  authorization?: string
}



export function convertTimeToMilliseconds(timeValue: string) {
  // Regular expressions to match and extract the value and unit
  const regex = /^(\d+)([smhdwy])$/;
  const match = timeValue.match(regex);

  if (!match) {
    throw new Error("Invalid time format");
  }

  const value = parseInt(match[1]);
  const unit = match[2];

  // Define conversion factors for each time unit
  const millisecondsInSecond = 1000;
  const millisecondsInMinute = millisecondsInSecond * 60;
  const millisecondsInHour = millisecondsInMinute * 60;
  const millisecondsInDay = millisecondsInHour * 24;
  const millisecondsInWeek = millisecondsInDay * 7;
  const millisecondsInYear = millisecondsInDay * 365; // Approximation for a year

  // Convert the time value to milliseconds based on the unit
  switch (unit) {
    case "s":
      return value * millisecondsInSecond;
    case "m":
      return value * millisecondsInMinute;
    case "h":
      return value * millisecondsInHour;
    case "d":
      return value * millisecondsInDay;
    case "w":
      return value * millisecondsInWeek;
    case "y":
      return value * millisecondsInYear;
    default:
      throw new Error("Invalid time unit");
  }
}



//jwt expire obj
export const jwtExpiresObject = {
  expiresIn: "4h",
  refreshExpiresIn: '2h',
}

export function maskEmailOrPhone(data: string): string {
  let maskedData: string;

  if (data.includes("@")) {
    // Check if it's an email
    const parts: string[] = data.split("@");
    const username: string = parts[0];
    const domain: string = parts[1];
    const maskedUsername: string =
        "*".repeat(username.length - 6) + username.slice(-4);
    maskedData = maskedUsername + "@" + domain;
  } else {
    // Assume it's a phone number
    const digitsOnly: string = data.replace(/\D+/g, ""); // Remove non-digit characters
    maskedData = "*".repeat(digitsOnly.length - 4) + digitsOnly.slice(-4);
  }

  return maskedData;
}