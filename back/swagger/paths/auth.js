/**
 * @openapi
 * tags:
 *   - name: Auth
 *     description: Authentication – login, logout, token refresh, and password management
 *
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Log in and obtain access & refresh tokens
 *     description: >
 *       Authenticates a user by email/password. On success, sets two HttpOnly
 *       cookies: `accessToken` (short-lived) and `refreshToken` (long-lived).
 *       Rate-limited to 30 requests per 15 minutes.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: admin@clinic.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: 'SecurePass123!'
 *     responses:
 *       200:
 *         description: Login successful; cookies set
 *         headers:
 *           Set-Cookie:
 *             description: 'Sets accessToken and refreshToken HttpOnly cookies'
 *             schema:
 *               type: string
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Login successful
 *                 data:
 *                   $ref: '#/components/schemas/User'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         description: Invalid credentials
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       429:
 *         description: Too many login attempts
 *
 * /api/auth/me:
 *   get:
 *     tags: [Auth]
 *     summary: Get the currently authenticated user
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current user object
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/User'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *
 * /api/auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Log out and clear auth cookies
 *     description: Clears the `accessToken` and `refreshToken` cookies.
 *     responses:
 *       200:
 *         description: Logout successful
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *
 * /api/auth/refresh:
 *   post:
 *     tags: [Auth]
 *     summary: Refresh the access token using the refresh token cookie
 *     description: >
 *       Reads the `refreshToken` HttpOnly cookie and issues a new `accessToken`
 *       cookie. No request body is needed.
 *     responses:
 *       200:
 *         description: New access token issued
 *         headers:
 *           Set-Cookie:
 *             description: New `accessToken` HttpOnly cookie
 *             schema:
 *               type: string
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *
 * /api/auth/change-password:
 *   patch:
 *     tags: [Auth]
 *     summary: Change the authenticated user's password
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [currentPassword, newPassword, confirmPassword]
 *             properties:
 *               currentPassword:
 *                 type: string
 *                 format: password
 *               newPassword:
 *                 type: string
 *                 format: password
 *                 minLength: 8
 *                 maxLength: 100
 *               confirmPassword:
 *                 type: string
 *                 format: password
 *                 description: Must match newPassword
 *     responses:
 *       200:
 *         description: Password changed successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
