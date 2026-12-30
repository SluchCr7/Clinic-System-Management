/**
 * @openapi
 * tags:
 *   - name: Audit Logs
 *     description: System audit trail (admin-only)
 *
 * /api/audit-logs:
 *   post:
 *     tags: [Audit Logs]
 *     summary: Manually create an audit log entry
 *     description: '**Roles:** admin. Most audit logs are created automatically by the system.'
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [action, resource]
 *             properties:
 *               action:
 *                 type: string
 *                 description: Audit action code
 *                 example: PATIENT_CREATED
 *                 enum:
 *                   - USER_CREATED
 *                   - USER_UPDATED
 *                   - USER_DEACTIVATED
 *                   - PASSWORD_CHANGED
 *                   - PROFILE_PHOTO_UPDATED
 *                   - LOGIN_SUCCESS
 *                   - LOGIN_FAILED
 *                   - LOGOUT
 *                   - TOKEN_REFRESHED
 *                   - PATIENT_CREATED
 *                   - PATIENT_UPDATED
 *                   - PATIENT_DEACTIVATED
 *                   - DOCTOR_CREATED
 *                   - DOCTOR_UPDATED
 *                   - DOCTOR_DEACTIVATED
 *                   - SCHEDULE_CREATED
 *                   - SCHEDULE_UPDATED
 *                   - SCHEDULE_DEACTIVATED
 *                   - APPOINTMENT_CREATED
 *                   - APPOINTMENT_UPDATED
 *                   - APPOINTMENT_CANCELLED
 *                   - APPOINTMENT_RESCHEDULED
 *                   - VISIT_CREATED
 *                   - VISIT_UPDATED
 *                   - VISIT_COMPLETED
 *                   - APPOINTMENT_COMPLETED
 *                   - PRESCRIPTION_CREATED
 *                   - PRESCRIPTION_UPDATED
 *                   - MEDICAL_SERVICE_CREATED
 *                   - MEDICAL_SERVICE_UPDATED
 *                   - MEDICAL_SERVICE_DEACTIVATED
 *                   - PERFORMED_SERVICE_CREATED
 *                   - PERFORMED_SERVICE_UPDATED
 *                   - INVOICE_CREATED
 *                   - INVOICE_UPDATED
 *                   - INVOICE_CANCELLED
 *                   - PAYMENT_CREATED
 *                   - MEDICAL_ATTACHMENT_UPLOADED
 *                   - MEDICAL_ATTACHMENT_DELETED
 *                   - LAB_ORDER_CREATED
 *                   - LAB_ORDER_UPDATED
 *                   - NOTIFICATION_CREATED
 *                   - NOTIFICATION_READ
 *                   - NOTIFICATIONS_READ_ALL
 *               resource:
 *                 type: string
 *                 example: Patient
 *                 enum: [User, Patient, Doctor, Schedule, Appointment, Visit, Prescription, MedicalService, PerformedService, Invoice, Payment, MedicalAttachment, LabOrder, Notification]
 *               resourceId:
 *                 $ref: '#/components/schemas/ObjectId'
 *               details:
 *                 type: object
 *                 additionalProperties: true
 *     responses:
 *       201:
 *         description: Audit log entry created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/AuditLog'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *
 *   get:
 *     tags: [Audit Logs]
 *     summary: List audit log entries
 *     description: '**Roles:** admin'
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/pageParam'
 *       - $ref: '#/components/parameters/limitParam'
 *       - $ref: '#/components/parameters/sortByParam'
 *       - $ref: '#/components/parameters/sortOrderParam'
 *       - $ref: '#/components/parameters/startDateParam'
 *       - $ref: '#/components/parameters/endDateParam'
 *       - in: query
 *         name: actor
 *         schema:
 *           $ref: '#/components/schemas/ObjectId'
 *         description: Filter by the user who performed the action
 *       - in: query
 *         name: action
 *         schema:
 *           type: string
 *         description: Filter by action code (e.g. PATIENT_CREATED)
 *       - in: query
 *         name: resource
 *         schema:
 *           type: string
 *         description: Filter by resource name (e.g. Patient)
 *       - in: query
 *         name: resourceId
 *         schema:
 *           $ref: '#/components/schemas/ObjectId'
 *     responses:
 *       200:
 *         description: Paginated audit log list
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/AuditLog'
 *                 pagination:
 *                   $ref: '#/components/schemas/PaginationMeta'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *
 * /api/audit-logs/{id}:
 *   get:
 *     tags: [Audit Logs]
 *     summary: Get an audit log entry by ID
 *     description: '**Roles:** admin'
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *     responses:
 *       200:
 *         description: Audit log entry
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/AuditLog'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
