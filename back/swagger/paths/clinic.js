/**
 * @openapi
 * tags:
 *   - name: Clinic
 *     description: Clinic settings and working hours
 *
 * /api/clinics/me:
 *   get:
 *     tags: [Clinic]
 *     summary: Get the authenticated user's clinic
 *     description: 'Returns the clinic associated with the currently authenticated user. **Roles:** all authenticated users.'
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Clinic object
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Clinic'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *
 *   patch:
 *     tags: [Clinic]
 *     summary: Update the authenticated user's clinic settings
 *     description: 'Update clinic name, working hours, currency, etc. **Roles:** all authenticated users (clinic-scoped).'
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateClinicBody'
 *     responses:
 *       200:
 *         description: Clinic updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Clinic'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
