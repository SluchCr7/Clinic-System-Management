/**
 * @openapi
 * tags:
 *   - name: Payment Methods
 *     description: Configurable payment method catalogue (cash, card, insurance, etc.)
 *
 * /api/payment-methods:
 *   get:
 *     tags: [Payment Methods]
 *     summary: List active payment methods
 *     description: '**Roles:** admin, receptionist, doctor'
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Active payment methods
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
 *                     $ref: '#/components/schemas/PaymentMethod'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *
 *   post:
 *     tags: [Payment Methods]
 *     summary: Create a payment method
 *     description: '**Roles:** admin'
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [code, nameAr, nameEn]
 *             properties:
 *               code:
 *                 type: string
 *                 pattern: '^[a-z0-9_]+$'
 *                 maxLength: 50
 *                 example: cash
 *               nameAr:
 *                 type: string
 *                 maxLength: 100
 *                 example: نقداً
 *               nameEn:
 *                 type: string
 *                 maxLength: 100
 *                 example: Cash
 *               requiresReference:
 *                 type: boolean
 *                 default: false
 *               isActive:
 *                 type: boolean
 *                 default: true
 *               isDefault:
 *                 type: boolean
 *                 default: false
 *               sortOrder:
 *                 type: integer
 *                 minimum: 0
 *                 default: 0
 *     responses:
 *       201:
 *         description: Payment method created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/PaymentMethod'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *
 * /api/payment-methods/all:
 *   get:
 *     tags: [Payment Methods]
 *     summary: List all payment methods including inactive ones
 *     description: '**Roles:** admin'
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All payment methods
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
 *                     $ref: '#/components/schemas/PaymentMethod'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *
 * /api/payment-methods/{id}:
 *   get:
 *     tags: [Payment Methods]
 *     summary: Get a payment method by ID
 *     description: '**Roles:** admin, receptionist, doctor'
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *     responses:
 *       200:
 *         description: Payment method object
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/PaymentMethod'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *
 *   patch:
 *     tags: [Payment Methods]
 *     summary: Update a payment method (enable/disable, rename, sort)
 *     description: '**Roles:** admin'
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
 *               nameAr:
 *                 type: string
 *                 maxLength: 100
 *               nameEn:
 *                 type: string
 *                 maxLength: 100
 *               requiresReference:
 *                 type: boolean
 *               isActive:
 *                 type: boolean
 *               isDefault:
 *                 type: boolean
 *               sortOrder:
 *                 type: integer
 *                 minimum: 0
 *     responses:
 *       200:
 *         description: Payment method updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/PaymentMethod'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
