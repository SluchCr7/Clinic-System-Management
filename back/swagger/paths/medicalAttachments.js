/**
 * @openapi
 * tags:
 *   - name: Medical Attachments
 *     description: Patient file attachments (lab reports, X-rays, documents)
 *
 * /api/medical-attachments:
 *   post:
 *     tags: [Medical Attachments]
 *     summary: Upload a medical attachment for a patient
 *     description: '**Roles:** admin, doctor, receptionist. File upload via `multipart/form-data`.'
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [patient, type, title, file]
 *             properties:
 *               patient:
 *                 type: string
 *                 description: Patient ID (MongoDB ObjectId)
 *                 example: '64b1f0e5c2a4e83b1c9d0f7a'
 *               visit:
 *                 type: string
 *                 description: Optional visit ID
 *                 nullable: true
 *               type:
 *                 type: string
 *                 enum: [lab_report, xray, prescription, medical_report, other]
 *               title:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 200
 *               description:
 *                 type: string
 *                 maxLength: 1000
 *                 nullable: true
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: The attachment file
 *     responses:
 *       201:
 *         description: Attachment uploaded
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/MedicalAttachment'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *
 *   get:
 *     tags: [Medical Attachments]
 *     summary: List medical attachments for a patient
 *     description: '**Roles:** admin, doctor, receptionist. `patient` query param is **required**.'
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: patient
 *         required: true
 *         schema:
 *           $ref: '#/components/schemas/ObjectId'
 *         description: Patient ID (required)
 *       - $ref: '#/components/parameters/pageParam'
 *       - $ref: '#/components/parameters/limitParam'
 *       - $ref: '#/components/parameters/sortByParam'
 *       - $ref: '#/components/parameters/sortOrderParam'
 *       - $ref: '#/components/parameters/searchParam'
 *       - in: query
 *         name: visit
 *         schema:
 *           $ref: '#/components/schemas/ObjectId'
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [lab_report, xray, prescription, medical_report, other]
 *     responses:
 *       200:
 *         description: Paginated attachment list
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
 *                     $ref: '#/components/schemas/MedicalAttachment'
 *                 pagination:
 *                   $ref: '#/components/schemas/PaginationMeta'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *
 * /api/medical-attachments/{id}:
 *   get:
 *     tags: [Medical Attachments]
 *     summary: Get a medical attachment by ID
 *     description: '**Roles:** admin, doctor, receptionist'
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *     responses:
 *       200:
 *         description: Medical attachment object
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/MedicalAttachment'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *
 *   delete:
 *     tags: [Medical Attachments]
 *     summary: Delete a medical attachment
 *     description: '**Roles:** admin. Also removes the file from cloud storage.'
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *     responses:
 *       200:
 *         description: Attachment deleted
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
