
const appointmentEvents = require("../events/appointmentEvents");

appointmentEvents.on("appointmentBooked", async (appointment) => {
  try {
    console.log(
      `[REMINDER] Sending reminder for ${appointment.appointmentNo}`
    );

    await new Promise((resolve) => setTimeout(resolve, 2000));

    console.log(
      `[REMINDER] done - ${appointment.appointmentNo}`
    );
  } catch (error) {
    console.error("[REMINDER] Error:", error.message);
  }
});
