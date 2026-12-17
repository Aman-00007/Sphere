import express from 'express';
import pool from '../db.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { createConsentRequest } from '../services/setu_aa/consent.service.js';
import { handleSetuWebhook } from '../services/setu_aa/webhook.service.js';

const router = express.Router();

/**
 * 1. Generate Consent Link (Protected: requires logged-in user)
 */
router.post('/generate-link', verifyToken, async (req, res) => {
    try {
        // Fetch user's phone number from DB so we don't rely on req.body
        const userRes = await pool.query(
            'SELECT phone_number FROM users WHERE id = $1',
            [req.user.id]
        );
        const userPhone = userRes.rows[0]?.phone_number || req.body.phone_number || "9876543210";

        // Call Setu Service
        const setuData = await createConsentRequest(userPhone);

        // Save pending row in linked_bank_accounts so the webhook can update it later
        await pool.query(
            `INSERT INTO linked_bank_accounts 
                (user_id, bank_name, bank_code, account_number, ifsc, consent_id, is_verified)
             VALUES ($1, $2, $3, $4, $5, $6, false)`,
            [req.user.id, 'Pending Setu Verification', 'SETU', 'PENDING', 'PENDING', setuData.consentId]
        );

        res.status(200).json({
            message: "Consent Link generated successfully",
            consentId: setuData.consentId,
            approval_url: setuData.url
        });
    } catch (error) {
        console.error("Route Error:", error);
        res.status(500).json({ message: "Failed to generate Setu link" });
    }
});


/**
 * 2. Setu Webhook Listener
 * Setu's servers will secretly call this URL when the user approves/rejects.
 * 
 */
router.post('/webhook', async (req, res) => {
    try {
        // Pass the incoming data straight to the webhook service we wrote
        await handleSetuWebhook(req.body);

        // Always return 200 OK so Setu knows we received it
        res.status(200).json({ status: "success" });
    } catch (error) {
        console.error("Webhook Route Error:", error);
        res.status(500).json({ message: "Failed to process webhook" });
    }
});

export default router;