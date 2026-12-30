/**
 * @openapi
 * tags:
 *   - name: Lab Orders
 *     description: Laboratory and radiology order management with file upload support
 *
 * /api/lab-orders:
 *   post:
 *     tags: [Lab Orders]
 *     summary: Create a lab/radiology order
 *     description: '**Roles:** doctor'
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: One of (visit/visitId), one of (patient/patientId), and one of (items/tests) must be provided.
 *             properties:
 *               visit:
 *                 $ref: '#/components/schemas/ObjectId'
 *               visitId:
 *                 $ref: '#/components/schemas/ObjectId'
 *               patient:
 *                 $ref: '#/components/schemas/ObjectId'
 *               patientId:
 *                 $ref: '#/components/schemas/ObjectId'
 *               doctor:
 *                 $ref: '#/components/schemas/ObjectId'
 *               type:
 *                 type: string
 *                 enum: [lab, radiology, LAB, IMAGING]
 *               priority:
 *                 type: string
 *                 enum: [routine, urgent, stat]
 *                 default: routine
 *               items:
 *                 type: array
 *                 items:
 *                   $ref: '#/components/schemas/LabOrderItem'
 *                 minItems: 1
 *               tests:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     name:
 *                       type: string
 *                     code:
 *                       type: string
 *                       nullable: true
 *                     instructions:
 *                       type: string
 *                       nullable: true
 *                 minItems: 1
 *               reason:
 *                 type: string
 *                 maxLength: 1000
 *                 nullable: true
 *               notes:
 *                 type: string
 *                 maxLength: 2000
 *                 nullable: true
 *               instructions:
 *                 type: string
 *                 maxLength: 1000
 *                 nullable: true
 *               clinicalNotes:
 *                 type: string
 *                 maxLength: 2000
 *                 nullable: true
 *               expectedBy:
 *                 type: string
 *                 format: date-time
 *                 nullable: true
 *     responses:
 *       201:
 *         description: Lab order created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/LabOrder'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *
 *   get:
 *     tags: [Lab Orders]
 *     summary: List lab orders grouped by patient/visit
 *     description: '**Roles:** doctor, receptionist'
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *       - in: query
 *         name: filter
 *         schema:
 *           type: string
 *           enum: [pending, all]
 *           default: pending
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [ordered, received, cancelled, all]
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [lab, radiology, all]
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [routine, urgent, all]
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Grouped lab orders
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
 *                     $ref: '#/components/schemas/LabOrder'
 *                 pagination:
 *                   $ref: '#/components/schemas/PaginationMeta'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *
 * /api/lab-orders/grouped:
 *   get:
 *     tags: [Lab Orders]
 *     summary: Alias for GET /api/lab-orders (grouped view)
 *     description: '**Roles:** doctor, receptionist. Same as `GET /api/lab-orders`.'
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: filter
 *         schema:
 *           type: string
 *           enum: [pending, all]
 *           default: pending
 *     responses:
 *       200:
 *         description: Grouped lab orders
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *
 * /api/lab-orders/pending/{patientId}:
 *   get:
 *     tags: [Lab Orders]
 *     summary: Get pending lab orders for a specific patient
 *     description: '**Roles:** doctor, receptionist'
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: patientId
 *         required: true
 *         schema:
 *           $ref: '#/components/schemas/ObjectId'
 *     responses:
 *       200:
 *         description: Pending lab orders for the patient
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
 *                     $ref: '#/components/schemas/LabOrder'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *
 * /api/lab-orders/{id}:
 *   get:
 *     tags: [Lab Orders]
 *     summary: Get a lab order by ID
 *     description: '**Roles:** doctor, receptionist'
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *     responses:
 *       200:
 *         description: Lab order object
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/LabOrder'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *
 *   patch:
 *     tags: [Lab Orders]
 *     summary: Update a lab order
 *     description: '**Roles:** doctor'
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             minProperties: 1
 *             properties:
 *               priority:
 *                 type: string
 *                 enum: [routine, urgent, stat]
 *               status:
 *                 type: string
 *                 enum: [ordered, received, cancelled, REQUESTED, RESULT_RECEIVED, CANCELLED]
 *               notes:
 *                 type: string
 *                 nullable: true
 *               resultNotes:
 *                 type: string
 *                 nullable: true
 *               externalFacilityName:
 *                 type: string
 *                 nullable: true
 *     responses:
 *       200:
 *         description: Lab order updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/LabOrder'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *
 * /api/lab-orders/items/{id}:
 *   patch:
 *     tags: [Lab Orders]
 *     summary: Update a lab order item (status, result notes, files)
 *     description: '**Roles:** doctor. Accepts `multipart/form-data` for file uploads (up to 10 files).'
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [ordered, received, cancelled, REQUESTED, RESULT_RECEIVED, CANCELLED]
 *               labName:
 *                 type: string
 *                 nullable: true
 *               resultNotes:
 *                 type: string
 *                 nullable: true
 *               cancelReason:
 *                 type: string
 *                 nullable: true
 *               receivedAt:
 *                 type: string
 *                 format: date-time
 *                 nullable: true
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: Up to 10 result files
 *     responses:
 *       200:
 *         description: Lab order item updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/LabOrderItem'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *
 * /api/lab-orders/items/{id}/files:
 *   post:
 *     tags: [Lab Orders]
 *     summary: Upload result files to a lab order item
 *     description: '**Roles:** doctor. Upload up to 10 files.'
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       200:
 *         description: Files uploaded
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *
 * /api/lab-orders/items/{id}/files/{fileId}:
 *   get:
 *     tags: [Lab Orders]
 *     summary: Serve / download a result file from a lab order item
 *     description: '**Roles:** doctor, receptionist'
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *       - in: path
 *         name: fileId
 *         required: true
 *         schema:
 *           $ref: '#/components/schemas/ObjectId'
 *     responses:
 *       200:
 *         description: File content stream
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *
 *   delete:
 *     tags: [Lab Orders]
 *     summary: Delete a result file from a lab order item
 *     description: '**Roles:** doctor'
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *       - in: path
 *         name: fileId
 *         required: true
 *         schema:
 *           $ref: '#/components/schemas/ObjectId'
 *     responses:
 *       200:
 *         description: File deleted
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
