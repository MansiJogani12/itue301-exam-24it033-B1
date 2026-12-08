
const appointmentEvents = require("../events/appointmentEvents");

appointmentEvents.on("appointment-booked", async (appointment) => {
  try {
    const timestamp = () => new Date().toISOString();
    console.log(`[REMINDER] start ${timestamp()} ${appointment.appointmentNo}`);

    await new Promise((resolve) => setTimeout(resolve, 2000));

    console.log(`[REMINDER] done ${timestamp()} ${appointment.appointmentNo}`);
  } catch (error) {
    console.error("[REMINDER] Error:", error.message);
  }
});
