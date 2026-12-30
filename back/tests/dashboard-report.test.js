const mongoose = require("mongoose");
const User = require("../modules/User/user.model");
const Patient = require("../modules/Patient/patient.model");
const Doctor = require("../modules/Doctor/doctor.model");
const Appointment = require("../modules/Appointment/appointment.model");
const Visit = require("../modules/Visit/visit.model");
const Invoice = require("../modules/Invoice/invoice.model");
const Payment = require("../modules/Payment/payment.model");
const LabOrder = require("../modules/LabOrder/labOrder.model");
const PerformedService = require("../modules/performedService/performedService.model");
const {
  getRevenueReport,
  getAppointmentsReport,
  getPatientsReport,
  getDoctorsReport,
  getLabOrdersReport,
  getPaymentsReport,
  getMedicalServicesReport,
} = require("../modules/Dashboard/dashboard.service");

describe("Dashboard reports", () => {
  test("returns consistent period data across all report endpoints", async () => {
    const userId = new mongoose.Types.ObjectId();
    const doctorId = new mongoose.Types.ObjectId();
    const patientId = new mongoose.Types.ObjectId();
    const appointmentId = new mongoose.Types.ObjectId();
    const visitId = new mongoose.Types.ObjectId();
    const invoiceId = new mongoose.Types.ObjectId();
    const serviceId = new mongoose.Types.ObjectId();
    const eventDate = new Date("2026-01-15T12:00:00.000Z");
    const reportQuery = {
      period: "custom",
      startDate: "2026-01-15",
      endDate: "2026-01-15",
    };

    await User.collection.insertOne({
      _id: userId,
      firstName: "Rana",
      lastName: "Doctor",
    });
    await Doctor.collection.insertOne({
      _id: doctorId,
      user: userId,
      specialization: "Family Medicine",
      yearsOfExperience: 8,
      consultationFee: 100,
      isActive: true,
      createdAt: eventDate,
    });
    await Patient.collection.insertOne({
      _id: patientId,
      doctor: doctorId,
      firstName: "Nour",
      lastName: "Patient",
      dateOfBirth: new Date("1990-01-01T00:00:00.000Z"),
      gender: "female",
      isActive: true,
      createdAt: eventDate,
    });
    await Appointment.collection.insertMany([
      {
        _id: appointmentId,
        patient: patientId,
        doctor: doctorId,
        appointmentDate: eventDate,
        status: "completed",
        createdBy: userId,
      },
      {
        _id: new mongoose.Types.ObjectId(),
        patient: patientId,
        doctor: doctorId,
        appointmentDate: eventDate,
        status: "no-show",
        createdBy: userId,
      },
    ]);
    await Visit.collection.insertOne({
      _id: visitId,
      appointment: appointmentId,
      patient: patientId,
      doctor: doctorId,
      status: "completed",
      completedAt: eventDate,
      createdAt: eventDate,
    });
    await Invoice.collection.insertOne({
      _id: invoiceId,
      invoiceNumber: "INV-REPORT-001",
      visit: visitId,
      patient: patientId,
      doctor: doctorId,
      total: 100,
      remainingAmount: 40,
      paidAmount: 60,
      status: "partially_paid",
      issuedAt: eventDate,
      createdAt: eventDate,
    });
    await Payment.collection.insertMany([
      {
        _id: new mongoose.Types.ObjectId(),
        invoice: invoiceId,
        patient: patientId,
        amount: 60,
        method: "cash",
        paidAt: eventDate,
        receivedBy: userId,
        isReversal: false,
      },
      {
        _id: new mongoose.Types.ObjectId(),
        invoice: invoiceId,
        patient: patientId,
        amount: -10,
        method: "cash",
        paidAt: eventDate,
        receivedBy: userId,
        isReversal: true,
      },
    ]);
    await LabOrder.collection.insertOne({
      _id: new mongoose.Types.ObjectId(),
      orderedAt: eventDate,
      status: "RESULT_RECEIVED",
      priority: "stat",
      items: [
        { name: "CBC", status: "RESULT_RECEIVED" },
        { name: "Cancelled panel", status: "CANCELLED" },
      ],
    });
    await PerformedService.collection.insertOne({
      _id: new mongoose.Types.ObjectId(),
      visit: visitId,
      patient: patientId,
      doctor: doctorId,
      service: serviceId,
      serviceName: "Consultation",
      serviceCode: "CONSULT",
      category: "Consultation",
      price: 50,
      quantity: 2,
      discount: 5,
      performedAt: eventDate,
    });

    const [
      revenue,
      appointments,
      patients,
      doctors,
      labOrders,
      payments,
      services,
    ] = await Promise.all([
      getRevenueReport(reportQuery),
      getAppointmentsReport(reportQuery),
      getPatientsReport(reportQuery),
      getDoctorsReport(reportQuery),
      getLabOrdersReport(reportQuery),
      getPaymentsReport(reportQuery),
      getMedicalServicesReport(reportQuery),
    ]);

    expect(revenue).toMatchObject({
      totalRevenue: 50,
      totalInvoiced: 100,
      totalOutstanding: 40,
      dailyRevenue: [{ date: "2026-01-15", revenue: 50 }],
    });
    expect(appointments).toMatchObject({
      totalAppointments: 2,
      byStatus: { completed: 1, noShow: 1 },
      dailyAppointments: [{ date: "2026-01-15", total: 2 }],
    });
    expect(patients).toMatchObject({
      current: { totalPatients: 1, activePatients: 1 },
      periodStats: { newPatients: 1 },
      patientsByGender: { female: 1 },
      patientsByAgeGroup: { "30-44": 1 },
    });
    expect(doctors).toMatchObject({
      current: { totalDoctors: 1, activeDoctors: 1 },
      periodStats: { newDoctors: 1 },
      doctorPerformance: [
        {
          doctorId: doctorId.toString(),
          doctorName: "Rana Doctor",
          appointmentCount: 2,
          visitCount: 1,
          revenueGenerated: 100,
        },
      ],
    });
    expect(labOrders).toMatchObject({
      totalOrders: 1,
      byStatus: { completed: 1 },
      byPriority: { urgent: 1 },
      topTests: [{ name: "CBC", count: 1 }],
    });
    expect(payments).toMatchObject({
      payments: {
        totalCollected: 50,
        grossCollected: 60,
        totalReversed: 10,
        paymentCount: 1,
        reversalCount: 1,
      },
      invoices: {
        invoiceCount: 1,
        totalInvoiced: 100,
        totalOutstanding: 40,
      },
      byMethod: { cash: 60 },
    });
    expect(services).toMatchObject({
      summary: {
        totalServices: 2,
        totalOperations: 1,
        totalRevenue: 95,
        averageServicePrice: 50,
      },
      services: [{ serviceName: "Consultation", quantity: 2, revenue: 95 }],
      categories: [{ category: "Consultation", quantity: 2, revenue: 95 }],
    });
  });
});
