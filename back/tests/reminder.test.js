jest.mock("../modules/Notification/notification.service", () => ({
  createNotification: jest.fn().mockResolvedValue({}),
}));

const Appointment = require("../modules/Appointment/appointment.model");
const Doctor = require("../modules/Doctor/doctor.model");
const Notification = require("../modules/Notification/notification.model");
const ReminderSettings = require("../modules/Notification/reminderSettings.model");
const Patient = require("../modules/Patient/patient.model");
const User = require("../modules/User/user.model");
const Clinic = require("../modules/Clinic/clinic.model");
const mongoose = require("mongoose");
const notificationService = require("../modules/Notification/notification.service");
const {
  runAppointmentReminders,
  runAppointmentAutoCancellations,
} = require("../utils/reminder");

const createAppointmentFixtures = async (appointmentDate) => {
  const receptionist = await User.create({
    firstName: "Rita",
    lastName: "Reception",
    email: "reception@example.com",
    password: "testpassword",
    role: "receptionist",
  });
  const doctorUser = await User.create({
    firstName: "Dana",
    lastName: "Doctor",
    email: "doctor@example.com",
    password: "testpassword",
    role: "doctor",
  });
  const doctorId = new mongoose.Types.ObjectId();
  const clinicId = new mongoose.Types.ObjectId();
  const doctor = await Doctor.create({
    _id: doctorId,
    user: doctorUser._id,
    clinic: clinicId,
    specialization: "Family Medicine",
    licenseNumber: "DOC-REMINDER-1",
    consultationFee: 50,
    createdBy: receptionist._id,
  });
  await Clinic.create({
    _id: clinicId,
    name: "عيادة د. Dana Doctor",
    slot_duration_minutes: 15,
    currency: "EGP",
    owner_doctor_id: doctorId,
  });
  const patient = await Patient.create({
    firstName: "Pat",
    lastName: "Patient",
    dateOfBirth: new Date("1990-01-01"),
    gender: "female",
    phone: "555-0100",
    doctor: doctor._id,
    createdBy: receptionist._id,
  });
  const appointment = await Appointment.create({
    patient: patient._id,
    doctor: doctor._id,
    appointmentDate,
    duration: 30,
    status: "scheduled",
    createdBy: receptionist._id,
  });

  return { appointment, patient, doctor, receptionist, doctorUser };
};

describe("appointment reminder worker", () => {
  beforeEach(() => {
    notificationService.createNotification.mockClear();
    notificationService.createNotification.mockResolvedValue({});
  });

  it("creates in-app notifications and marks the appointment as reminded", async () => {
    await ReminderSettings.create({
      enabled: true,
      minutesBefore: 1,
      lastCheckedAt: null,
    });
    const { appointment, receptionist, doctorUser } =
      await createAppointmentFixtures(new Date(Date.now() + 90_000));

    const result = await runAppointmentReminders();

    const updatedAppointment = await Appointment.findById(appointment._id);
    expect(result.processed).toBe(1);
    expect(updatedAppointment.reminderSent).toBe(true);
    expect(notificationService.createNotification).toHaveBeenCalledTimes(2);
    expect(notificationService.createNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        recipient: String(doctorUser._id),
        type: "appointment",
        relatedModel: "Appointment",
        relatedId: appointment._id,
        eventKey: `appointment-reminder:${appointment._id}:${appointment.appointmentDate.getTime()}:${doctorUser._id}`,
      })
    );
    expect(notificationService.createNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        recipient: String(receptionist._id),
      })
    );
    expect(await Notification.countDocuments()).toBe(0);
  });

  it("does not send reminders when the clinic has disabled them", async () => {
    await ReminderSettings.create({
      enabled: false,
      minutesBefore: 1,
      lastCheckedAt: null,
    });
    const { appointment } = await createAppointmentFixtures(
      new Date(Date.now() + 90_000)
    );

    const result = await runAppointmentReminders();

    const unchangedAppointment = await Appointment.findById(appointment._id);
    expect(result.enabled).toBe(false);
    expect(unchangedAppointment.reminderSent).toBe(false);
    expect(notificationService.createNotification).not.toHaveBeenCalled();
  });

  it("cancels untouched appointments after their scheduled duration", async () => {
    const now = new Date();
    const { appointment, patient, doctor, receptionist } =
      await createAppointmentFixtures(new Date(now.getTime() - 40 * 60 * 1000));
    const dueDate = new Date(now.getTime() - 40 * 60 * 1000);
    const stillInProgressDate = new Date(now.getTime() - 10 * 60 * 1000);
    await Appointment.updateOne(
      { _id: appointment._id },
      { $set: { updatedBy: receptionist._id } }
    );

    await Appointment.create([
      {
        patient: patient._id,
        doctor: doctor._id,
        appointmentDate: dueDate,
        duration: 30,
        status: "confirmed",
        createdBy: receptionist._id,
      },
      {
        patient: patient._id,
        doctor: doctor._id,
        appointmentDate: dueDate,
        duration: 30,
        status: "checked_in",
        checkedInAt: dueDate,
        createdBy: receptionist._id,
      },
      {
        patient: patient._id,
        doctor: doctor._id,
        appointmentDate: dueDate,
        duration: 30,
        status: "in_progress",
        startedAt: dueDate,
        createdBy: receptionist._id,
      },
      {
        patient: patient._id,
        doctor: doctor._id,
        appointmentDate: stillInProgressDate,
        duration: 30,
        status: "scheduled",
        createdBy: receptionist._id,
      },
    ]);

    const result = await runAppointmentAutoCancellations(now);

    const cancelledAppointment = await Appointment.findById(appointment._id);
    expect(result.processed).toBe(2);
    expect(cancelledAppointment.status).toBe("cancelled");
    expect(cancelledAppointment.cancelledAt).toEqual(now);
    expect(cancelledAppointment.cancelledBy).toBeNull();
    expect(cancelledAppointment.updatedBy).toBeNull();
    expect(cancelledAppointment.cancellationReason).toMatch(
      /Automatically cancelled/
    );
    expect(cancelledAppointment.statusHistory.at(-1)).toMatchObject({
      from: "scheduled",
      to: "cancelled",
      changedBy: null,
      changedAt: now,
      reason: cancelledAppointment.cancellationReason,
    });
    expect(
      await Appointment.countDocuments({ status: "checked_in" })
    ).toBe(1);
    expect(
      await Appointment.countDocuments({ status: "in_progress" })
    ).toBe(1);
    expect(
      await Appointment.countDocuments({
        status: "scheduled",
        appointmentDate: stillInProgressDate,
      })
    ).toBe(1);
    expect((await runAppointmentAutoCancellations(now)).processed).toBe(0);
  });
});
