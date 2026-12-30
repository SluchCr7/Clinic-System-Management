/**
 * @openapi
 * components:
 *   securitySchemes:
 *     cookieAuth:
 *       type: apiKey
 *       in: cookie
 *       name: accessToken
 *       description: >
 *         JWT access token stored in an HttpOnly cookie named `accessToken`.
 *         Use POST /api/auth/login to obtain it, or POST /api/auth/refresh to renew.
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *       description: >
 *         Alternatively, pass the access token via Authorization: Bearer <token> header.
 *
 *   parameters:
 *     idParam:
 *       in: path
 *       name: id
 *       required: true
 *       schema:
 *         type: string
 *         pattern: '^[a-fA-F0-9]{24}$'
 *       description: MongoDB ObjectId (24-character hex string)
 *     pageParam:
 *       in: query
 *       name: page
 *       schema:
 *         type: integer
 *         minimum: 1
 *         default: 1
 *       description: Page number for pagination
 *     limitParam:
 *       in: query
 *       name: limit
 *       schema:
 *         type: integer
 *         minimum: 1
 *         maximum: 100
 *         default: 10
 *       description: Number of items per page
 *     sortByParam:
 *       in: query
 *       name: sortBy
 *       schema:
 *         type: string
 *       description: Field name to sort by
 *     sortOrderParam:
 *       in: query
 *       name: sortOrder
 *       schema:
 *         type: string
 *         enum: [asc, desc]
 *         default: desc
 *       description: Sort direction
 *     searchParam:
 *       in: query
 *       name: search
 *       schema:
 *         type: string
 *       description: Text search query
 *     startDateParam:
 *       in: query
 *       name: startDate
 *       schema:
 *         type: string
 *         format: date-time
 *       description: Filter results from this date (ISO 8601)
 *     endDateParam:
 *       in: query
 *       name: endDate
 *       schema:
 *         type: string
 *         format: date-time
 *       description: Filter results up to this date (ISO 8601)
 *
 *   schemas:
 *     ObjectId:
 *       type: string
 *       pattern: '^[a-fA-F0-9]{24}$'
 *       example: '64b1f0e5c2a4e83b1c9d0f7a'
 *
 *     SuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *
 *     PaginationMeta:
 *       type: object
 *       properties:
 *         total:
 *           type: integer
 *           description: Total number of matching documents
 *         page:
 *           type: integer
 *         limit:
 *           type: integer
 *         totalPages:
 *           type: integer
 *
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: 'Resource not found'
 *         code:
 *           type: string
 *           example: 'NOT_FOUND'
 *
 *     ValidationErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: '"email" must be a valid email'
 *         code:
 *           type: string
 *           example: 'VALIDATION_ERROR'
 *
 *     ProfilePhoto:
 *       type: object
 *       properties:
 *         url:
 *           type: string
 *           format: uri
 *           nullable: true
 *         publicId:
 *           type: string
 *           nullable: true
 *
 *     # ─── USER ───────────────────────────────────────────────────────────────────
 *     User:
 *       type: object
 *       properties:
 *         _id:
 *           $ref: '#/components/schemas/ObjectId'
 *         firstName:
 *           type: string
 *           example: Ahmed
 *         lastName:
 *           type: string
 *           example: Hassan
 *         email:
 *           type: string
 *           format: email
 *           example: ahmed@clinic.com
 *         phone:
 *           type: string
 *           example: '+201001234567'
 *         role:
 *           type: string
 *           enum: [admin, doctor, receptionist]
 *         isActive:
 *           type: boolean
 *           example: true
 *         profilePhoto:
 *           $ref: '#/components/schemas/ProfilePhoto'
 *         lastLogin:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     CreateUserBody:
 *       type: object
 *       required: [firstName, lastName, email, password, phone, role]
 *       properties:
 *         firstName:
 *           type: string
 *           minLength: 2
 *           maxLength: 50
 *           example: Ahmed
 *         lastName:
 *           type: string
 *           minLength: 2
 *           maxLength: 50
 *           example: Hassan
 *         email:
 *           type: string
 *           format: email
 *           example: ahmed@clinic.com
 *         password:
 *           type: string
 *           minLength: 8
 *           maxLength: 100
 *           format: password
 *           example: 'SecurePass123!'
 *         phone:
 *           type: string
 *           example: '+201001234567'
 *         role:
 *           type: string
 *           enum: [admin, doctor, receptionist]
 *         isActive:
 *           type: boolean
 *
 *     UpdateUserBody:
 *       type: object
 *       minProperties: 1
 *       properties:
 *         firstName:
 *           type: string
 *           minLength: 2
 *           maxLength: 50
 *         lastName:
 *           type: string
 *           minLength: 2
 *           maxLength: 50
 *         email:
 *           type: string
 *           format: email
 *         phone:
 *           type: string
 *         role:
 *           type: string
 *           enum: [admin, doctor, receptionist]
 *         isActive:
 *           type: boolean
 *
 *     # ─── PATIENT ─────────────────────────────────────────────────────────────
 *     Address:
 *       type: object
 *       properties:
 *         street:
 *           type: string
 *         city:
 *           type: string
 *         country:
 *           type: string
 *
 *     EmergencyContact:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *         phone:
 *           type: string
 *         relationship:
 *           type: string
 *
 *     Patient:
 *       type: object
 *       properties:
 *         _id:
 *           $ref: '#/components/schemas/ObjectId'
 *         firstName:
 *           type: string
 *           example: Sara
 *         lastName:
 *           type: string
 *           example: Ali
 *         dateOfBirth:
 *           type: string
 *           format: date
 *           example: '1990-05-15'
 *         gender:
 *           type: string
 *           enum: [male, female]
 *         phone:
 *           type: string
 *           example: '+201001234567'
 *         email:
 *           type: string
 *           format: email
 *           nullable: true
 *         bloodType:
 *           type: string
 *           enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
 *           nullable: true
 *         allergies:
 *           type: array
 *           items:
 *             type: string
 *         chronicDiseases:
 *           type: array
 *           items:
 *             type: string
 *         address:
 *           $ref: '#/components/schemas/Address'
 *         emergencyContact:
 *           $ref: '#/components/schemas/EmergencyContact'
 *         doctor:
 *           $ref: '#/components/schemas/ObjectId'
 *         isActive:
 *           type: boolean
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     CreatePatientBody:
 *       type: object
 *       required: [firstName, lastName, dateOfBirth, gender, phone]
 *       properties:
 *         doctor:
 *           $ref: '#/components/schemas/ObjectId'
 *         firstName:
 *           type: string
 *           minLength: 2
 *           maxLength: 50
 *           example: Sara
 *         lastName:
 *           type: string
 *           minLength: 2
 *           maxLength: 50
 *           example: Ali
 *         dateOfBirth:
 *           type: string
 *           format: date
 *           example: '1990-05-15'
 *         gender:
 *           type: string
 *           enum: [male, female]
 *         phone:
 *           type: string
 *           example: '+201001234567'
 *         email:
 *           type: string
 *           format: email
 *           nullable: true
 *         bloodType:
 *           type: string
 *           enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
 *         allergies:
 *           type: array
 *           items:
 *             type: string
 *           default: []
 *         chronicDiseases:
 *           type: array
 *           items:
 *             type: string
 *           default: []
 *         address:
 *           $ref: '#/components/schemas/Address'
 *         emergencyContact:
 *           $ref: '#/components/schemas/EmergencyContact'
 *
 *     # ─── DOCTOR ──────────────────────────────────────────────────────────────
 *     Doctor:
 *       type: object
 *       properties:
 *         _id:
 *           $ref: '#/components/schemas/ObjectId'
 *         user:
 *           $ref: '#/components/schemas/User'
 *         specialization:
 *           type: string
 *           example: Cardiology
 *         licenseNumber:
 *           type: string
 *           example: LIC-12345
 *         consultationFee:
 *           type: number
 *           example: 200
 *         bio:
 *           type: string
 *           nullable: true
 *         yearsOfExperience:
 *           type: integer
 *           example: 10
 *         isActive:
 *           type: boolean
 *         clinic:
 *           $ref: '#/components/schemas/ObjectId'
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     CreateDoctorBody:
 *       type: object
 *       required: [user, specialization, licenseNumber, consultationFee]
 *       properties:
 *         user:
 *           $ref: '#/components/schemas/ObjectId'
 *         specialization:
 *           type: string
 *           minLength: 2
 *           maxLength: 100
 *           example: Cardiology
 *         licenseNumber:
 *           type: string
 *           maxLength: 50
 *           example: LIC-12345
 *         consultationFee:
 *           type: number
 *           minimum: 0
 *           example: 200
 *         bio:
 *           type: string
 *           maxLength: 1000
 *           nullable: true
 *         yearsOfExperience:
 *           type: integer
 *           minimum: 0
 *           maximum: 70
 *           default: 0
 *
 *     # ─── CLINIC ──────────────────────────────────────────────────────────────
 *     WorkingHoursDay:
 *       type: object
 *       properties:
 *         open:
 *           type: string
 *           pattern: '^([01]\d|2[0-3]):[0-5]\d$'
 *           example: '09:00'
 *           nullable: true
 *         close:
 *           type: string
 *           pattern: '^([01]\d|2[0-3]):[0-5]\d$'
 *           example: '17:00'
 *           nullable: true
 *         closed:
 *           type: boolean
 *           default: false
 *         emergency:
 *           type: boolean
 *           default: false
 *
 *     WorkingHours:
 *       type: object
 *       properties:
 *         sunday:
 *           $ref: '#/components/schemas/WorkingHoursDay'
 *         monday:
 *           $ref: '#/components/schemas/WorkingHoursDay'
 *         tuesday:
 *           $ref: '#/components/schemas/WorkingHoursDay'
 *         wednesday:
 *           $ref: '#/components/schemas/WorkingHoursDay'
 *         thursday:
 *           $ref: '#/components/schemas/WorkingHoursDay'
 *         friday:
 *           $ref: '#/components/schemas/WorkingHoursDay'
 *         saturday:
 *           $ref: '#/components/schemas/WorkingHoursDay'
 *
 *     Clinic:
 *       type: object
 *       properties:
 *         _id:
 *           $ref: '#/components/schemas/ObjectId'
 *         name:
 *           type: string
 *           example: Al-Nour Medical Center
 *         license_number:
 *           type: string
 *           nullable: true
 *         slot_duration_minutes:
 *           type: integer
 *           example: 30
 *         currency:
 *           type: string
 *           enum: [USD, EGP, EUR, SAR, AED, GBP]
 *           default: EGP
 *         currencySymbol:
 *           type: string
 *           example: ج.م
 *         tax_note:
 *           type: string
 *           nullable: true
 *         working_hours:
 *           $ref: '#/components/schemas/WorkingHours'
 *         syncDoctorSchedule:
 *           type: boolean
 *
 *     UpdateClinicBody:
 *       type: object
 *       minProperties: 1
 *       properties:
 *         name:
 *           type: string
 *           minLength: 1
 *           maxLength: 150
 *         license_number:
 *           type: string
 *           maxLength: 100
 *           nullable: true
 *         slot_duration_minutes:
 *           type: integer
 *           minimum: 1
 *         currency:
 *           type: string
 *           enum: [USD, EGP, EUR, SAR, AED, GBP]
 *         tax_note:
 *           type: string
 *           maxLength: 300
 *           nullable: true
 *         syncDoctorSchedule:
 *           type: boolean
 *         working_hours:
 *           $ref: '#/components/schemas/WorkingHours'
 *
 *     # ─── SCHEDULE ────────────────────────────────────────────────────────────
 *     Schedule:
 *       type: object
 *       properties:
 *         _id:
 *           $ref: '#/components/schemas/ObjectId'
 *         doctor:
 *           $ref: '#/components/schemas/ObjectId'
 *         dayOfWeek:
 *           type: integer
 *           minimum: 0
 *           maximum: 6
 *           description: '0=Sunday, 1=Monday, … 6=Saturday'
 *         startTime:
 *           type: string
 *           example: '09:00'
 *         endTime:
 *           type: string
 *           example: '17:00'
 *         breakStart:
 *           type: string
 *           nullable: true
 *           example: '13:00'
 *         breakEnd:
 *           type: string
 *           nullable: true
 *           example: '14:00'
 *         isActive:
 *           type: boolean
 *         createdAt:
 *           type: string
 *           format: date-time
 *
 *     CreateScheduleBody:
 *       type: object
 *       required: [dayOfWeek, startTime, endTime]
 *       properties:
 *         doctor:
 *           $ref: '#/components/schemas/ObjectId'
 *         dayOfWeek:
 *           type: integer
 *           minimum: 0
 *           maximum: 6
 *         startTime:
 *           type: string
 *           pattern: '^([01]\d|2[0-3]):[0-5]\d$'
 *           example: '09:00'
 *         endTime:
 *           type: string
 *           pattern: '^([01]\d|2[0-3]):[0-5]\d$'
 *           example: '17:00'
 *         breakStart:
 *           type: string
 *           nullable: true
 *         breakEnd:
 *           type: string
 *           nullable: true
 *
 *     # ─── APPOINTMENT ─────────────────────────────────────────────────────────
 *     Appointment:
 *       type: object
 *       properties:
 *         _id:
 *           $ref: '#/components/schemas/ObjectId'
 *         patient:
 *           $ref: '#/components/schemas/ObjectId'
 *         doctor:
 *           $ref: '#/components/schemas/ObjectId'
 *         clinic:
 *           $ref: '#/components/schemas/ObjectId'
 *         appointmentDate:
 *           type: string
 *           format: date-time
 *         duration:
 *           type: integer
 *           description: Duration in minutes
 *           example: 30
 *         status:
 *           type: string
 *           enum: [scheduled, confirmed, checked_in, in_progress, completed, cancelled, no-show]
 *         reason:
 *           type: string
 *           nullable: true
 *         notes:
 *           type: string
 *           nullable: true
 *         isFollowUp:
 *           type: boolean
 *         cancellationReason:
 *           type: string
 *           nullable: true
 *         createdAt:
 *           type: string
 *           format: date-time
 *
 *     CreateAppointmentBody:
 *       type: object
 *       required: [patient, doctor, appointmentDate]
 *       properties:
 *         patient:
 *           $ref: '#/components/schemas/ObjectId'
 *         doctor:
 *           $ref: '#/components/schemas/ObjectId'
 *         appointmentDate:
 *           type: string
 *           format: date-time
 *           example: '2026-12-15T10:00:00Z'
 *         duration:
 *           type: integer
 *           minimum: 5
 *           maximum: 240
 *           default: 30
 *         reason:
 *           type: string
 *           maxLength: 500
 *           nullable: true
 *         notes:
 *           type: string
 *           maxLength: 1000
 *           nullable: true
 *         isFollowUp:
 *           type: boolean
 *         followUpReason:
 *           type: string
 *           maxLength: 500
 *           nullable: true
 *         originatingVisit:
 *           $ref: '#/components/schemas/ObjectId'
 *         followUpOf:
 *           $ref: '#/components/schemas/ObjectId'
 *
 *     # ─── VISIT ───────────────────────────────────────────────────────────────
 *     BloodPressure:
 *       type: object
 *       properties:
 *         systolic:
 *           type: integer
 *           minimum: 50
 *           maximum: 250
 *         diastolic:
 *           type: integer
 *           minimum: 30
 *           maximum: 150
 *
 *     Vitals:
 *       type: object
 *       properties:
 *         temperature:
 *           type: number
 *           minimum: 25
 *           maximum: 45
 *           description: Body temperature in Celsius
 *         bloodPressure:
 *           $ref: '#/components/schemas/BloodPressure'
 *         heartRate:
 *           type: integer
 *           minimum: 20
 *           maximum: 250
 *         respiratoryRate:
 *           type: integer
 *           minimum: 5
 *           maximum: 60
 *         oxygenSaturation:
 *           type: number
 *           minimum: 50
 *           maximum: 100
 *         weight:
 *           type: number
 *           minimum: 0.1
 *           maximum: 500
 *         height:
 *           type: number
 *           minimum: 1
 *           maximum: 300
 *
 *     Visit:
 *       type: object
 *       properties:
 *         _id:
 *           $ref: '#/components/schemas/ObjectId'
 *         appointment:
 *           $ref: '#/components/schemas/ObjectId'
 *         patient:
 *           $ref: '#/components/schemas/ObjectId'
 *         doctor:
 *           $ref: '#/components/schemas/ObjectId'
 *         clinic:
 *           $ref: '#/components/schemas/ObjectId'
 *         chiefComplaint:
 *           type: string
 *         symptoms:
 *           type: array
 *           items:
 *             type: string
 *         vitals:
 *           $ref: '#/components/schemas/Vitals'
 *         examination:
 *           type: string
 *           nullable: true
 *         diagnosis:
 *           type: array
 *           items:
 *             type: string
 *         doctorNotes:
 *           type: string
 *           nullable: true
 *         status:
 *           type: string
 *           enum: [in_progress, completed]
 *         followUpDate:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         createdAt:
 *           type: string
 *           format: date-time
 *
 *     CreateVisitBody:
 *       type: object
 *       required: [appointment, patient, doctor, chiefComplaint]
 *       properties:
 *         appointment:
 *           $ref: '#/components/schemas/ObjectId'
 *         patient:
 *           $ref: '#/components/schemas/ObjectId'
 *         doctor:
 *           $ref: '#/components/schemas/ObjectId'
 *         chiefComplaint:
 *           type: string
 *           minLength: 2
 *           maxLength: 500
 *         symptoms:
 *           type: array
 *           items:
 *             type: string
 *           default: []
 *         vitals:
 *           $ref: '#/components/schemas/Vitals'
 *         examination:
 *           type: string
 *           maxLength: 2000
 *           nullable: true
 *         diagnosis:
 *           type: array
 *           items:
 *             type: string
 *           default: []
 *         doctorNotes:
 *           type: string
 *           maxLength: 3000
 *           nullable: true
 *         followUpDate:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         followUpDuration:
 *           type: integer
 *           minimum: 5
 *           maximum: 240
 *           default: 30
 *         bookFollowUp:
 *           type: boolean
 *           default: false
 *         followUpReason:
 *           type: string
 *           maxLength: 500
 *           nullable: true
 *
 *     # ─── PRESCRIPTION ────────────────────────────────────────────────────────
 *     Medication:
 *       type: object
 *       required: [name, dosage, frequency, duration]
 *       properties:
 *         name:
 *           type: string
 *           minLength: 2
 *           maxLength: 200
 *           example: Amoxicillin
 *         dosage:
 *           type: string
 *           example: '500mg'
 *         frequency:
 *           type: string
 *           example: 'Three times daily'
 *         duration:
 *           type: string
 *           example: '7 days'
 *         route:
 *           type: string
 *           enum: [oral, topical, injection, inhalation, ophthalmic, otic, nasal, rectal, other]
 *           default: oral
 *         instructions:
 *           type: string
 *           maxLength: 500
 *           nullable: true
 *
 *     Prescription:
 *       type: object
 *       properties:
 *         _id:
 *           $ref: '#/components/schemas/ObjectId'
 *         visit:
 *           $ref: '#/components/schemas/ObjectId'
 *         patient:
 *           $ref: '#/components/schemas/ObjectId'
 *         doctor:
 *           $ref: '#/components/schemas/ObjectId'
 *         medications:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Medication'
 *         generalInstructions:
 *           type: string
 *           nullable: true
 *         notes:
 *           type: string
 *           nullable: true
 *         createdAt:
 *           type: string
 *           format: date-time
 *
 *     # ─── MEDICAL SERVICE ─────────────────────────────────────────────────────
 *     MedicalService:
 *       type: object
 *       properties:
 *         _id:
 *           $ref: '#/components/schemas/ObjectId'
 *         name:
 *           type: string
 *           example: Blood Test
 *         code:
 *           type: string
 *           example: BT-001
 *         description:
 *           type: string
 *           nullable: true
 *         category:
 *           type: string
 *           example: Laboratory
 *         price:
 *           type: number
 *           example: 150
 *         duration:
 *           type: integer
 *           example: 30
 *         notes:
 *           type: string
 *           nullable: true
 *         isActive:
 *           type: boolean
 *         doctor:
 *           $ref: '#/components/schemas/ObjectId'
 *
 *     # ─── PERFORMED SERVICE ───────────────────────────────────────────────────
 *     PerformedService:
 *       type: object
 *       properties:
 *         _id:
 *           $ref: '#/components/schemas/ObjectId'
 *         visit:
 *           $ref: '#/components/schemas/ObjectId'
 *         patient:
 *           $ref: '#/components/schemas/ObjectId'
 *         doctor:
 *           $ref: '#/components/schemas/ObjectId'
 *         service:
 *           $ref: '#/components/schemas/ObjectId'
 *         serviceName:
 *           type: string
 *         serviceCode:
 *           type: string
 *         price:
 *           type: number
 *         quantity:
 *           type: integer
 *         discount:
 *           type: number
 *         total:
 *           type: number
 *         notes:
 *           type: string
 *           nullable: true
 *         performedAt:
 *           type: string
 *           format: date-time
 *
 *     # ─── INVOICE ─────────────────────────────────────────────────────────────
 *     InvoiceServiceItem:
 *       type: object
 *       properties:
 *         serviceId:
 *           $ref: '#/components/schemas/ObjectId'
 *         quantity:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         discount:
 *           type: number
 *           minimum: 0
 *           default: 0
 *
 *     Invoice:
 *       type: object
 *       properties:
 *         _id:
 *           $ref: '#/components/schemas/ObjectId'
 *         invoiceNumber:
 *           type: string
 *         visit:
 *           $ref: '#/components/schemas/ObjectId'
 *         patient:
 *           $ref: '#/components/schemas/ObjectId'
 *         doctor:
 *           $ref: '#/components/schemas/ObjectId'
 *         services:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/InvoiceServiceItem'
 *         subtotal:
 *           type: number
 *         discount:
 *           type: number
 *         tax:
 *           type: number
 *         total:
 *           type: number
 *         amountPaid:
 *           type: number
 *         amountDue:
 *           type: number
 *         status:
 *           type: string
 *           enum: [unpaid, partially_paid, paid, cancelled]
 *         notes:
 *           type: string
 *           nullable: true
 *         issuedAt:
 *           type: string
 *           format: date-time
 *
 *     # ─── PAYMENT ─────────────────────────────────────────────────────────────
 *     Payment:
 *       type: object
 *       properties:
 *         _id:
 *           $ref: '#/components/schemas/ObjectId'
 *         invoice:
 *           $ref: '#/components/schemas/ObjectId'
 *         amount:
 *           type: number
 *           example: 500
 *         paymentMethod:
 *           $ref: '#/components/schemas/ObjectId'
 *         method:
 *           type: string
 *           example: cash
 *           nullable: true
 *         referenceNumber:
 *           type: string
 *           nullable: true
 *         transactionReference:
 *           type: string
 *           nullable: true
 *         notes:
 *           type: string
 *           nullable: true
 *         paidAt:
 *           type: string
 *           format: date-time
 *         receivedBy:
 *           $ref: '#/components/schemas/ObjectId'
 *         isReversed:
 *           type: boolean
 *
 *     CreatePaymentBody:
 *       type: object
 *       required: [amount]
 *       properties:
 *         invoice:
 *           $ref: '#/components/schemas/ObjectId'
 *         amount:
 *           type: number
 *           minimum: 0.01
 *           example: 500
 *         paymentMethod:
 *           type: string
 *           nullable: true
 *         method:
 *           type: string
 *           nullable: true
 *         referenceNumber:
 *           type: string
 *           maxLength: 200
 *           nullable: true
 *         transactionReference:
 *           type: string
 *           maxLength: 200
 *           nullable: true
 *         notes:
 *           type: string
 *           maxLength: 1000
 *           nullable: true
 *         paidAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         idempotencyKey:
 *           type: string
 *           maxLength: 100
 *           nullable: true
 *
 *     # ─── PAYMENT METHOD ──────────────────────────────────────────────────────
 *     PaymentMethod:
 *       type: object
 *       properties:
 *         _id:
 *           $ref: '#/components/schemas/ObjectId'
 *         code:
 *           type: string
 *           example: cash
 *         nameAr:
 *           type: string
 *           example: نقداً
 *         nameEn:
 *           type: string
 *           example: Cash
 *         requiresReference:
 *           type: boolean
 *         isActive:
 *           type: boolean
 *         isDefault:
 *           type: boolean
 *         sortOrder:
 *           type: integer
 *
 *     # ─── LAB ORDER ───────────────────────────────────────────────────────────
 *     LabOrderItem:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *           example: CBC
 *         type:
 *           type: string
 *           enum: [lab, radiology, LAB, IMAGING]
 *           default: lab
 *         code:
 *           type: string
 *           nullable: true
 *         instructions:
 *           type: string
 *           nullable: true
 *         labName:
 *           type: string
 *           nullable: true
 *         resultNotes:
 *           type: string
 *           nullable: true
 *         status:
 *           type: string
 *           enum: [ordered, received, cancelled, REQUESTED, RESULT_RECEIVED, CANCELLED]
 *
 *     LabOrder:
 *       type: object
 *       properties:
 *         _id:
 *           $ref: '#/components/schemas/ObjectId'
 *         visit:
 *           $ref: '#/components/schemas/ObjectId'
 *         patient:
 *           $ref: '#/components/schemas/ObjectId'
 *         doctor:
 *           $ref: '#/components/schemas/ObjectId'
 *         type:
 *           type: string
 *           enum: [lab, radiology, LAB, IMAGING]
 *         priority:
 *           type: string
 *           enum: [routine, urgent, stat]
 *         items:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/LabOrderItem'
 *         status:
 *           type: string
 *           enum: [ordered, received, cancelled, REQUESTED, RESULT_RECEIVED, CANCELLED]
 *         reason:
 *           type: string
 *           nullable: true
 *         notes:
 *           type: string
 *           nullable: true
 *         orderedAt:
 *           type: string
 *           format: date-time
 *
 *     # ─── MEDICAL ATTACHMENT ──────────────────────────────────────────────────
 *     MedicalAttachment:
 *       type: object
 *       properties:
 *         _id:
 *           $ref: '#/components/schemas/ObjectId'
 *         patient:
 *           $ref: '#/components/schemas/ObjectId'
 *         visit:
 *           $ref: '#/components/schemas/ObjectId'
 *           nullable: true
 *         type:
 *           type: string
 *           enum: [lab_report, xray, prescription, medical_report, other]
 *         title:
 *           type: string
 *         description:
 *           type: string
 *           nullable: true
 *         file:
 *           type: object
 *           properties:
 *             url:
 *               type: string
 *               format: uri
 *             publicId:
 *               type: string
 *         uploadedBy:
 *           $ref: '#/components/schemas/ObjectId'
 *         createdAt:
 *           type: string
 *           format: date-time
 *
 *     # ─── NOTIFICATION ────────────────────────────────────────────────────────
 *     Notification:
 *       type: object
 *       properties:
 *         _id:
 *           $ref: '#/components/schemas/ObjectId'
 *         recipient:
 *           $ref: '#/components/schemas/ObjectId'
 *         type:
 *           type: string
 *           enum: [appointment, lab_order, payment, prescription, medical_attachment, visit_completed, lab_result, lab_cancelled, system]
 *         title:
 *           type: string
 *         message:
 *           type: string
 *         isRead:
 *           type: boolean
 *         readAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         priority:
 *           type: string
 *           enum: [low, medium, high]
 *         createdAt:
 *           type: string
 *           format: date-time
 *
 *     # ─── AUDIT LOG ───────────────────────────────────────────────────────────
 *     AuditLog:
 *       type: object
 *       properties:
 *         _id:
 *           $ref: '#/components/schemas/ObjectId'
 *         actor:
 *           $ref: '#/components/schemas/ObjectId'
 *         action:
 *           type: string
 *           example: PATIENT_CREATED
 *         resource:
 *           type: string
 *           example: Patient
 *         resourceId:
 *           $ref: '#/components/schemas/ObjectId'
 *         details:
 *           type: object
 *         ipAddress:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *
 *     # ─── DOCTOR ASSIGNMENT ───────────────────────────────────────────────────
 *     DoctorAssignment:
 *       type: object
 *       properties:
 *         _id:
 *           $ref: '#/components/schemas/ObjectId'
 *         doctor:
 *           $ref: '#/components/schemas/ObjectId'
 *         receptionist:
 *           $ref: '#/components/schemas/ObjectId'
 *         clinic:
 *           $ref: '#/components/schemas/ObjectId'
 *         isActive:
 *           type: boolean
 *         notes:
 *           type: string
 *           nullable: true
 *         createdAt:
 *           type: string
 *           format: date-time
 *
 *   responses:
 *     Unauthorized:
 *       description: Authentication required or token invalid/expired
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ErrorResponse'
 *           example:
 *             success: false
 *             message: Authentication required
 *             code: UNAUTHORIZED
 *     Forbidden:
 *       description: Authenticated but insufficient role
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ErrorResponse'
 *           example:
 *             success: false
 *             message: Access denied
 *             code: FORBIDDEN
 *     NotFound:
 *       description: Resource not found
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ErrorResponse'
 *           example:
 *             success: false
 *             message: Resource not found
 *             code: NOT_FOUND
 *     ValidationError:
 *       description: Request body / query failed validation
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ValidationErrorResponse'
 *     InternalError:
 *       description: Unexpected server error
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ErrorResponse'
 */
