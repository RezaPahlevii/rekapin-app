// app/lib/attendance-utils.ts

export const JAM_KERJA_WAJIB = 7.5;

export function calculateHours(
  timeInMorning: Date,
  timeOutNoon: Date,
  timeInAfternoon: Date,
  timeOutEvening: Date
) {
  // Pastikan semua input adalah objek Date yang valid
  if (!timeInMorning || !timeOutNoon || !timeInAfternoon || !timeOutEvening) {
    return { actualHoursWorked: 0, overtimeHours: 0 };
  }

  const morningDuration = timeOutNoon.getTime() - timeInMorning.getTime();
  const afternoonDuration = timeOutEvening.getTime() - timeInAfternoon.getTime();

  // Cek jika durasi negatif (urutan jam salah)
  if (morningDuration < 0 || afternoonDuration < 0) {
      return { actualHoursWorked: 0, overtimeHours: 0 };
  }

  const totalHoursWorked = (morningDuration + afternoonDuration) / (1000 * 60 * 60);

  let actualHoursWorked = totalHoursWorked;
  let overtimeHours = 0;

  if (totalHoursWorked > JAM_KERJA_WAJIB) {
    actualHoursWorked = JAM_KERJA_WAJIB;
    overtimeHours = totalHoursWorked - JAM_KERJA_WAJIB;
  }
  
  return { 
    actualHoursWorked: parseFloat(actualHoursWorked.toFixed(2)), 
    overtimeHours: parseFloat(overtimeHours.toFixed(2)) 
  };
}