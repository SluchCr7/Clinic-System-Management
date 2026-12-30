/**
 * @openapi
 * tags:
 *   - name: Performed Services
 *     description: Services rendered during a visit
 *
 * /api/performed-services:
 *   post:
 *     tags: [Performed Services]
 *     summary: Record a service performed during a visit
 *     description: '**Roles:** doctor, receptionist'
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [visit, patient, doctor, service]
 *             properties:
 *               visit:
 *                 $ref: '#/components/schemas/ObjectId'
 *               patient:
 *                 $ref: '#/components/schemas/ObjectId'
 *               doctor:
 *                 $ref: '#/components/schemas/ObjectId'
 *               service:
 *                 $ref: '#/components/schemas/ObjectId'
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 100
 *                 default: 1
 *               discount:
 *                 type: number
 *                 minimum: 0
 *                 default: 0
 *               notes:
 *                 type: string
 *                 maxLength: 1000
 *                 nullable: true
 *               performedAt:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       201:
 *         description: Performed service recorded
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/PerformedService'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *
 *   get:
 *     tags: [Performed Services]
 *     summary: List performed services
 *     description: '**Roles:** admin, doctor, receptionist'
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
 *         name: patient
 *         schema:
 *           $ref: '#/components/schemas/ObjectId'
 *       - in: query
 *         name: doctor
 *         schema:
 *           $ref: '#/components/schemas/ObjectId'
 *       - in: query
 *         name: visit
 *         schema:
 *           $ref: '#/components/schemas/ObjectId'
 *       - in: query
 *         name: service
 *         schema:
 *           $ref: '#/components/schemas/ObjectId'
 *     responses:
 *       200:
 *         description: Paginated performed service list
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
 *                     $ref: '#/components/schemas/PerformedService'
 *                 pagination:
 *                   $ref: '#/components/schemas/PaginationMeta'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *
 * /api/performed-services/{id}:
 *   get:
 *     tags: [Performed Services]
 *     summary: Get a performed service by ID
 *     description: '**Roles:** admin, doctor, receptionist'
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *     responses:
 *       200:
 *         description: Performed service object
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/PerformedService'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *
 *   patch:
 *     tags: [Performed Services]
 *     summary: Update a performed service record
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
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 100
 *               discount:
 *                 type: number
 *                 minimum: 0
 *               notes:
 *                 type: string
 *                 nullable: true
 *               performedAt:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       200:
 *         description: Performed service updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/PerformedService'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
